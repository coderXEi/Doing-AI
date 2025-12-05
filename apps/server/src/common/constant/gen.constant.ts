export class GenConstants {
  /** Single table (CRUD) */
  public static readonly TPL_CRUD: string = 'crud';

  /** Tree table (CRUD) */
  public static readonly TPL_TREE: string = 'tree';

  /** Master-detail table (CRUD) */
  public static readonly TPL_SUB: string = 'sub';

  /** Tree code field */
  public static readonly TREE_CODE: string = 'treeCode';

  /** Tree parent code field */
  public static readonly TREE_PARENT_CODE: string = 'treeParentCode';

  /** Tree name field */
  public static readonly TREE_NAME: string = 'treeName';

  /** Parent menu ID field */
  public static readonly PARENT_MENU_ID: string = 'parentMenuId';

  /** Parent menu name field */
  public static readonly PARENT_MENU_NAME: string = 'parentMenuName';

  /** Database string types */
  public static readonly COLUMNTYPE_STR: string[] = ['char', 'varchar', 'nvarchar', 'varchar2'];

  /** Database text types */
  public static readonly COLUMNTYPE_TEXT: string[] = ['tinytext', 'text', 'mediumtext', 'longtext'];

  /** Database time types */
  public static readonly COLUMNTYPE_TIME: string[] = ['datetime', 'time', 'date', 'timestamp'];

  /** Database number types */
  public static readonly COLUMNTYPE_NUMBER: string[] = [
    'tinyint',
    'smallint',
    'mediumint',
    'int',
    'number',
    'integer',
    'bit',
    'bigint',
    'float',
    'double',
    'decimal',
  ];

  /** Fields not required for page insert */
  public static readonly COLUMNNAME_NOT_INSERT: string[] = [
    'id',
    'create_by',
    'create_time',
    'del_flag',
  ];

  /** Fields not required for page edit */
  public static readonly COLUMNNAME_NOT_EDIT: string[] = [
    'id',
    'create_by',
    'create_time',
    'del_flag',
  ];

  /** Fields not required for page list display */
  public static readonly COLUMNNAME_NOT_LIST: string[] = [
    'id',
    'create_by',
    'create_time',
    'del_flag',
    'update_by',
    'update_time',
  ];

  /** Fields not required for page query */
  public static readonly COLUMNNAME_NOT_QUERY: string[] = [
    'id',
    'create_by',
    'create_time',
    'del_flag',
    'update_by',
    'update_time',
    'remark',
  ];

  /** Entity base class fields */
  public static readonly BASE_ENTITY: string[] = [
    'createBy',
    'createTime',
    'updateBy',
    'updateTime',
    'remark',
  ];

  /** Tree base class fields */
  public static readonly TREE_ENTITY: string[] = [
    'parentName',
    'parentId',
    'orderNum',
    'ancestors',
    'children',
  ];

  /** Text input */
  public static readonly HTML_INPUT: string = 'input';

  /** Text area */
  public static readonly HTML_TEXTAREA: string = 'textarea';

  /** Dropdown select */
  public static readonly HTML_SELECT: string = 'select';

  /** Radio button */
  public static readonly HTML_RADIO: string = 'radio';

  /** Checkbox */
  public static readonly HTML_CHECKBOX: string = 'checkbox';

  /** Date picker */
  public static readonly HTML_DATETIME: string = 'datetime';

  /** Image upload control */
  public static readonly HTML_IMAGE_UPLOAD: string = 'imageUpload';

  /** File upload control */
  public static readonly HTML_FILE_UPLOAD: string = 'fileUpload';

  /** Rich text editor */
  public static readonly HTML_EDITOR: string = 'editor';

  /** String type */
  public static readonly TYPE_STRING: string = 'String';

  /** Integer type */
  public static readonly TYPE_INTEGER: string = 'Integer';

  /** Long integer type */
  public static readonly TYPE_LONG: string = 'Long';

  /** Floating point type */
  public static readonly TYPE_DOUBLE: string = 'Double';

  /** High precision decimal type */
  public static readonly TYPE_BIGDECIMAL: string = 'BigDecimal';

  /** Date type */
  public static readonly TYPE_DATE: string = 'Date';

  /** Equal query */
  public static readonly QUERY_EQ: string = 'EQ';

  /** Not equal query */
  public static readonly QUERY_NE: string = 'NE';

  /** Greater than query */
  public static readonly QUERY_GT: string = 'GT';

  /** Greater than or equal query */
  public static readonly QUERY_GTE: string = 'GTE';

  /** Less than query */
  public static readonly QUERY_LT: string = 'LT';

  /** Less than or equal query */
  public static readonly QUERY_LTE: string = 'LTE';

  /** Fuzzy query */
  public static readonly QUERY_LIKE: string = 'LIKE';

  /** Date range query */
  public static readonly QUERY_BETWEEN: string = 'BETWEEN';

  /** Required */
  public static readonly REQUIRE: string = '1';

  /** Not required */
  public static readonly NOT_REQUIRE: string = '0';

  public static readonly TYPE_NUMBER: string = 'Number';
}
