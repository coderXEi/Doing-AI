import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { isNotEmpty } from 'class-validator';
import {
  TableName,
  CreateGenTableDto,
  GenDbTableList,
  GenTableList,
  GenTableUpdate,
} from './dto/create-genTable-dto';
import { ResultData } from 'src/common/utils/result';
import { FormatDate, GetNowDate } from 'src/common/utils/index';
import { GenTableEntity } from './entities/gen-table.entity';
import { GenTableColumnEntity } from './entities/gen-table-cloumn.entity';
import toolConfig from './config';
import { GenConstants } from 'src/common/constant/gen.constant';
import { camelCase, toLower } from 'lodash';
import { arraysContains, getColumnLength, StringUtils, capitalize } from './utils/index';
import { index as templateIndex } from './template/index';
import archiver from 'archiver';
import * as fs from 'fs-extra';
import * as path from 'node:path';
import { UserDto } from 'src/module/system/user/user.decorator';

@Injectable()
export class ToolService {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
    @InjectRepository(GenTableEntity)
    private readonly genTableEntityRep: Repository<GenTableEntity>,
    @InjectRepository(GenTableColumnEntity)
    private readonly genTableColumnEntityRep: Repository<GenTableColumnEntity>,
  ) {}
  /**
   * Query generation table data
   * @param query
   * @returns
   */
  async findAll(query: GenTableList) {
    const { pageNum = 1, pageSize = 10, tableNames, tableComment } = query;
    const entity = this.genTableEntityRep.createQueryBuilder('entity');
    entity.where('entity.delFlag = :delFlag', { delFlag: '0' });
    if (tableNames) {
      entity.andWhere('entity.tableName LIKE :tableNames', { tableNames: `%${tableNames}%` });
    }

    if (tableComment) {
      entity.andWhere('entity.comment LIKE :tableComment', { tableComment: `%${tableComment}%` });
    }
    const [list, total] = await entity
      .skip((pageNum - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();
    return ResultData.ok({
      list,
      total,
    });
  }

  /**
   * Import table
   * @param table
   * @param req
   * @returns
   */
  async importTable(table: TableName, user: UserDto) {
    const tableNames = table.tableNames.split(',');
    const tableList = await this.selectDbTableListByNames(tableNames);

    for (const table of tableList) {
      const tableName = table.tableName;
      const tableData: CreateGenTableDto = {
        tableName,
        tableComment: table.tableComment?.trim() || table.tableName,
        className: toolConfig.autoRemovePre
          ? StringUtils.toPascalCase(
              tableName.replace(new RegExp(toolConfig.tablePrefix.join('|')), ''),
            )
          : StringUtils.toPascalCase(tableName),
        packageName: toolConfig.packageName,
        moduleName: toolConfig.moduleName,
        businessName: tableName.slice(tableName.lastIndexOf('_') + 1), // Generate business name
        functionName: table.tableComment?.trim() || table.tableName, // Generate function name
        functionAuthor: toolConfig.author,
        createBy: user.userName,
      };
      const tableInfo = await this.genTableEntityRep.save(tableData);

      const tableColumn: any = await this.getTableColumnInfo(tableName);
      for (const column of tableColumn) {
        this.initTableColumn(column, tableInfo);
        column.sort = Number(column.sort);
        await this.genTableColumnEntityRep.save(column);
      }
    }
    return ResultData.ok('添加成功');
  }

  /**
   * Sync database. After importing data tables for code generation, if database structure is changed (e.g., fields deleted or added), sync update table data
   * @param table
   */
  async synchDb(tableName: string) {
    const table = await this.findOneByTableName(tableName);
    if (!table) throw new BadRequestException('同步数据失败，原表结构不存在！');
    // Table column info already in the database
    const tableColumns = table.columns;
    // Updated database table column info
    const columns: any = await this.getTableColumnInfo(tableName);

    if (!columns || !columns?.length)
      throw new BadRequestException('同步数据失败，原表结构不存在！');
    // Store previously generated column info
    const tableColumnMap = {};
    for (const v of tableColumns) {
      tableColumnMap[v.columnName] = v;
    }

    // Update or insert columns
    for (const column of columns) {
      // Initialize column values
      this.initTableColumn(column, table);
      // If stored before, update
      if (tableColumnMap[column.columnName]) {
        // Previously stored column
        const prevColumn = tableColumnMap[column.columnName];
        column.columnId = prevColumn.columnId;
        column.sort = Number(column.sort);
        if (column.isList === '1') {
          // If it's a list, keep query type/dictionary type options
          column.dictType = prevColumn.dictType;
          column.queryType = prevColumn.queryType;
        }
        await this.genTableColumnEntityRep.update({ columnId: column.columnId }, column);
      }
      // Insert
      else {
        column.sort = Number(column);
        await this.genTableEntityRep.save(column);
      }
    }
    // Delete data that no longer exists in the table
    if (tableColumns.length > 0) {
      const delColumns = tableColumns
        .filter((v) => !columns.some((z) => z.columnName === v.columnName))
        .map((v) => v.columnId);
      if (delColumns.length > 0) {
        await this.genTableColumnEntityRep.delete(delColumns);
      }
    }
    return ResultData.ok();
  }

  /**
   * Get table basic info by table names (including comments)
   * @param tableNames
   * @returns
   */
  selectDbTableListByNames(tableNames: string[]) {
    if (!tableNames.length) return null;
    return this.dataSource.query(
      `select table_name as tableName, table_comment as tableComment, create_time as createTime, update_time as updateTime from information_schema.tables
      where table_schema = (select database())
      and table_name NOT LIKE 'qrtz_%' and table_name NOT LIKE 'gen_%'
      and table_name NOT IN (select table_name from gen_table)
      and table_name IN (${'?,'.repeat(tableNames.length).slice(0, -1)})`,
      tableNames,
    );
  }

  /**
   * Get table column info and comments by table name
   * @param tableName
   * @returns
   */
  async getTableColumnInfo(tableName: string) {
    if (!tableName) return null;
    return this.dataSource.query(
      `SELECT column_name AS columnName,
      (CASE WHEN (is_nullable = 'no' && column_key != 'PRI') THEN '1' ELSE '0' END) AS isRequired,
      (CASE WHEN column_key = 'PRI' THEN '1' ELSE '0' END) AS isPk,
      ordinal_position AS sort,
      column_comment AS columnComment,
      column_default AS columnDefault,
      (CASE WHEN extra = 'auto_increment' THEN '1' ELSE '0' END) AS isIncrement,
      SUBSTRING_INDEX(column_type, '(', 1) AS columnType
      FROM information_schema.columns WHERE table_schema = (SELECT DATABASE())  AND table_name = '${tableName}' ORDER BY ordinal_position`,
    );
  }

  /**
   * Query table details by ID
   * @param id
   * @returns
   */
  async findOne(id: number) {
    const data = await this.genTableEntityRep.findOne({ where: { tableId: id, delFlag: '0' } });
    const columns = await this.genTableColumnEntityRep.find({
      where: { tableId: id, delFlag: '0' },
    });
    return ResultData.ok({ info: { ...data, columns } });
  }

  /**
   * Query table details by table name
   * @param tableName
   * @returns
   */
  async findOneByTableName(tableName: string) {
    const data = await this.genTableEntityRep.findOne({ where: { tableName, delFlag: '0' } });
    const columns = await this.genTableColumnEntityRep.find({
      where: { tableId: data.tableId, delFlag: '0' },
    });
    return { ...data, columns };
  }

  /**
   * Update code generation info
   * @param genTableUpdate
   * @returns
   */
  async genUpdate(genTableUpdate: GenTableUpdate) {
    for (const item of genTableUpdate.columns) {
      if (item.columnId)
        await this.genTableColumnEntityRep.update({ columnId: item.columnId }, item);
    }
    delete genTableUpdate.columns;
    await this.genTableEntityRep.update({ tableId: +genTableUpdate.tableId }, genTableUpdate);
    return ResultData.ok({ genTableUpdate });
  }

  /**
   * Delete table
   * @param id
   * @returns
   */
  async remove(id: number) {
    await this.genTableEntityRep.delete({ tableId: id });
    await this.genTableColumnEntityRep.delete({ tableId: id });
    return ResultData.ok();
  }

  /**
   * Generate code zip package
   * @param table
   * @param res
   */
  async batchGenCode(table: TableName, res) {
    const zipFilePath = path.join(__dirname, 'temp.zip');
    const output = fs.createWriteStream(zipFilePath);
    const archive = archiver('zip', {
      zlib: { level: 9 },
    });
    output.on('close', async () => {
      res.download(zipFilePath, 'download.zip', async (err) => {
        if (!err) await fs.remove(zipFilePath);
        else res.status(500).send('Error downloading file');
      });
    });

    archive.on('error', (err) => {
      throw err;
    });
    const tableNamesList = table.tableNames.split(',');
    const tableList = await Promise.all(
      tableNamesList.map(async (item) => {
        const data = await this.genTableEntityRep.findOne({
          where: { tableName: item, delFlag: '0' },
        });
        const columns = await this.genTableColumnEntityRep.find({
          where: { tableId: data.tableId, delFlag: '0' },
        });
        const primaryKey = await this.getPrimaryKey(columns);
        return { primaryKey, BusinessName: data.businessName, ...data, columns };
      }),
    );

    archive.pipe(output);
    for (const item of tableList) {
      const list = templateIndex(item);
      const templates = [
        {
          content: list['tool/template/nestjs/entity.ts.vm'],
          path: `nestjs/${item.BusinessName}/entities/${item.businessName}.entity.ts`,
        },
        {
          content: list['tool/template/nestjs/dto.ts.vm'],
          path: `nestjs/${item.BusinessName}/dto/${item.businessName}.dto.ts`,
        },
        {
          content: list['tool/template/nestjs/controller.ts.vm'],
          path: `nestjs/${item.BusinessName}/${item.businessName}.controller.ts`,
        },
        {
          content: list['tool/template/nestjs/service.ts.vm'],
          path: `nestjs/${item.BusinessName}/${item.businessName}.service.ts`,
        },
        {
          content: list['tool/template/nestjs/module.ts.vm'],
          path: `nestjs/${item.BusinessName}/${item.businessName}.module.ts`,
        },
        {
          content: list['tool/template/vue/api.js.vm'],
          path: `vue/${item.BusinessName}/${item.businessName}.js`,
        },
        {
          content: list['tool/template/vue/indexVue.vue.vm'],
          path: `vue/${item.BusinessName}/${item.businessName}/index.vue`,
        },
        {
          content: list['tool/template/vue/dialogVue.vue.vm'],
          path: `vue/${item.BusinessName}/${item.businessName}/components/indexDialog.vue`,
        },
      ];

      for (const template of templates) {
        if (!template.content) throw new Error('One or more templates are undefined');
        archive.append(Buffer.from(template.content), { name: template.path });
      }
    }

    await archive.finalize();
  }
  /**
   * Query primary key ID
   */
  async getPrimaryKey(columns) {
    for (const column of columns) {
      if (column.isPk === '1') {
        return column.javaField;
      }
    }
    return null;
  }

  /**
   * Preview generated code
   * @param id
   * @returns
   */
  async preview(id: number) {
    const data = await this.genTableEntityRep.findOne({ where: { tableId: id, delFlag: '0' } });
    const columns = await this.genTableColumnEntityRep.find({
      where: { tableId: id, delFlag: '0' },
    });
    const primaryKey = await this.getPrimaryKey(columns);
    const info = { primaryKey, BusinessName: capitalize(data.businessName), ...data, columns };
    return ResultData.ok(templateIndex(info));
  }
  /**
   * Query db database list
   * @returns
   */
  async genDbList(q: GenDbTableList) {
    const params = [];
    let sql = `
    select table_name as tableName, table_comment as tableComment, create_time as createTime, update_time as updateTime from information_schema.tables
    where table_schema = (select database())
    and table_name NOT LIKE 'qrtz_%' and table_name NOT LIKE 'gen_%'
    and table_name NOT IN (select table_name from gen_table)`;
    let sqlCount = `
    select count(*) as total from information_schema.tables
    where table_schema = (select database())
    and table_name NOT LIKE 'qrtz_%' and table_name NOT LIKE 'gen_%'
    and table_name NOT IN (select table_name from gen_table)
    `;
    if (isNotEmpty(q.tableName)) {
      sql += ` and table_name like concat("%", ?,"%") `;
      sqlCount += ` and table_name like concat("%", ?,"%") `;
      params.push(q.tableName);
    }
    if (isNotEmpty(q.tableComment)) {
      sql += ` and table_comment like concat("%", ?,"%") `;
      sqlCount += ` and table_comment like concat("%", ?,"%") `;
      params.push(q.tableComment);
    }
    sql += `
      ORDER BY create_time desc, update_time desc
      limit ${(q.pageNum - 1) * q.pageSize},${q.pageSize}
      	`;
    const data = {
      list: await this.dataSource.query(sql, params).then((res) =>
        res.map((v) => ({
          ...v,
          createTime: FormatDate(v.createTime),
          updateTime: FormatDate(v.updateTime),
        })),
      ),
      total: Number((await this.dataSource.query(sqlCount, params))[0]?.total),
    };
    return ResultData.ok(data);
  }

  /**
   * Initialize table column field info
   * @param column
   * @param table
   */
  initTableColumn(column: any, table: any) {
    const columnName = column.columnName;
    const dataType = column.columnType;
    column.tableId = table.tableId;
    column.javaField = camelCase(columnName);
    column.javaType = GenConstants.TYPE_STRING;
    column.queryType = GenConstants.QUERY_EQ;
    column.createBy = column.createBy || 'admin';
    column.columnComment = column.columnComment || column.columnName;
    column.createTime = column.createTime || GetNowDate();
    column.updateBy = 'admin';
    column.updateTime = GetNowDate();
    if (arraysContains(GenConstants.COLUMNTYPE_TEXT, dataType)) {
      column.htmlType = GenConstants.HTML_TEXTAREA;
    } else if (arraysContains(GenConstants.COLUMNTYPE_STR, dataType)) {
      const len = getColumnLength(dataType);
      column.htmlType = len >= 500 ? GenConstants.HTML_TEXTAREA : GenConstants.HTML_INPUT;
    } else if (arraysContains(GenConstants.COLUMNTYPE_TIME, dataType)) {
      column.javaType = GenConstants.TYPE_DATE;
      column.htmlType = GenConstants.HTML_DATETIME;
    } else if (arraysContains(GenConstants.COLUMNTYPE_NUMBER, dataType)) {
      column.htmlType = GenConstants.HTML_INPUT;
      column.javaType = GenConstants.TYPE_NUMBER;
    }

    column.isRequired = GenConstants.NOT_REQUIRE;

    // Insert fields
    if (!arraysContains(GenConstants.COLUMNNAME_NOT_INSERT, columnName)) {
      column.isInsert = GenConstants.REQUIRE;
    }

    // Edit fields
    if (!arraysContains(GenConstants.COLUMNNAME_NOT_EDIT, columnName)) {
      column.isEdit = GenConstants.REQUIRE;
    }
    // List fields
    if (!arraysContains(GenConstants.COLUMNNAME_NOT_LIST, columnName)) {
      column.isList = GenConstants.REQUIRE;
    }
    // Query fields
    if (
      !arraysContains(GenConstants.COLUMNNAME_NOT_QUERY, columnName) &&
      column.htmlType != GenConstants.HTML_TEXTAREA
    ) {
      column.isQuery = GenConstants.REQUIRE;
    }

    // Primary key field
    if (column.isPk == '1') {
      column.isInsert = GenConstants.NOT_REQUIRE;
      column.isEdit = GenConstants.REQUIRE;
      column.isQuery = GenConstants.REQUIRE;
      column.isList = GenConstants.REQUIRE;
    }

    const lowerColumnName = toLower(columnName);
    // Query field type
    if (lowerColumnName.includes('name')) {
      column.queryType = GenConstants.QUERY_LIKE;
    }
    // Status field set as radio button
    if (lowerColumnName.includes('status')) {
      column.htmlType = GenConstants.HTML_RADIO;
    }
    // Type & gender fields set as dropdown
    else if (lowerColumnName.includes('type') || lowerColumnName.includes('sex')) {
      column.htmlType = GenConstants.HTML_SELECT;
    }
    // Date field set as date picker
    else if (
      lowerColumnName.includes('time') ||
      lowerColumnName.includes('_date') ||
      lowerColumnName.includes('Date')
    ) {
      column.htmlType = GenConstants.HTML_DATETIME;
      column.queryType = GenConstants.QUERY_BETWEEN;
    }
    // Image field set as image upload control
    else if (lowerColumnName.includes('image')) {
      column.htmlType = GenConstants.HTML_IMAGE_UPLOAD;
    }
    // File field set as file upload control
    else if (lowerColumnName.includes('file')) {
      column.htmlType = GenConstants.HTML_FILE_UPLOAD;
    }
    // Content field set as rich text editor
    else if (lowerColumnName.includes('content')) {
      column.htmlType = GenConstants.HTML_EDITOR;
    }
  }
}
