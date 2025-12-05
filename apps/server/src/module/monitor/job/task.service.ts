import type { OnModuleInit } from '@nestjs/common';
import type { ModuleRef } from '@nestjs/core';
import type { JobLogService } from './job-log.service';
import { Injectable, Logger } from '@nestjs/common';
import { Task, TaskRegistry } from 'src/common/decorators/task.decorator';

@Injectable()
export class TaskService implements OnModuleInit {
  private readonly logger = new Logger(TaskService.name);
  // eslint-disable-next-line ts/no-unsafe-function-type
  private readonly taskMap = new Map<string, Function>();
  private serviceInstances = new Map<string, any>();

  constructor(
    private moduleRef: ModuleRef,
    private jobLogService: JobLogService,
  ) {}

  onModuleInit() {
    this.initializeTasks();
  }

  /**
   * Initialize task mapping
   */
  private async initializeTasks() {
    const tasks = TaskRegistry.getInstance().getTasks();

    // Print all modules

    for (const { classOrigin, methodName, metadata } of tasks) {
      try {
        // Get or create service instance
        let serviceInstance = this.serviceInstances.get(classOrigin.name);
        if (!serviceInstance) {
          // Dynamically get service instance
          serviceInstance = await this.moduleRef.get(classOrigin);
          this.serviceInstances.set(classOrigin.name, serviceInstance);
        }

        // Bind method to instance
        const method = serviceInstance[methodName].bind(serviceInstance);
        this.taskMap.set(metadata.name, method);
        this.logger.log(`注册任务: ${metadata.name}`);
      } catch (error) {
        this.logger.error(`注册任务失败 ${metadata.name}: ${error.message}`);
      }
    }
  }

  /**
   * 获取所有已注册的任务
   */
  getTasks() {
    return Array.from(this.taskMap.keys());
  }

  /**
   * Execute task and record log
   */
  async executeTask(invokeTarget: string, jobName?: string, jobGroup?: string) {
    const startTime = new Date();
    let status = '0';
    let jobMessage = '执行成功';
    let exceptionInfo = '';

    try {
      // Use regex to parse function name and parameters
      const regex = /^([^(]+)(?:\((.*)\))?$/;
      const match = invokeTarget.match(regex);

      if (!match) {
        // throw new Error('调用目标格式错误');
      }

      const [, methodName, paramsStr] = match;
      const params = paramsStr ? this.parseParams(paramsStr) : [];

      // Get task method
      const taskFn = this.taskMap.get(methodName);
      if (!taskFn) {
        throw new Error(`任务 ${methodName} 不存在`);
      }
      // Execute task
      await taskFn(...params);
      return true;
    } catch (error) {
      status = '1';
      jobMessage = '执行失败';
      exceptionInfo = error.message;
      this.logger.error(`执行任务失败: ${error.message}`);
      return false;
    } finally {
      // Record log
      const endTime = new Date();
      const duration = endTime.getTime() - startTime.getTime();

      await this.jobLogService.addJobLog({
        jobName: jobName || '未知任务',
        jobGroup: jobGroup || 'DEFAULT',
        invokeTarget,
        status,
        jobMessage: `${jobMessage}，耗时 ${duration}ms`,
        exceptionInfo,
        createTime: startTime,
      });
    }
  }

  /**
   * 解析参数字符串
   * 支持以下格式:
   * - 字符串: 'text' 或 "text"
   * - 数字: 123 或 123.45
   * - 布尔值: true 或 false
   * - null
   * - undefined
   * - 数组: [1, 'text', true]
   * - 对象: {a: 1, b: 'text'}
   */
  private parseParams(paramsStr: string): any[] {
    if (!paramsStr.trim()) {
      return [];
    }

    try {
      // Replace single quotes with double quotes
      const normalizedStr = paramsStr
        .replace(/'/g, '"')
        // Handle unquoted strings
        .replace(/([{,]\s*)([a-z_]\w*)\s*:/gi, '$1"$2":');

      // Try to parse as JSON
      // eslint-disable-next-line no-new-func
      return new Function(`return [${normalizedStr}]`)();
    } catch (error) {
      this.logger.error(`解析参数失败: ${error.message}`);
      return [];
    }
  }

  @Task({
    name: 'task.noParams',
    description: '无参示例任务',
  })
  async ryNoParams() {
    this.logger.log('执行无参示例任务');
  }

  @Task({
    name: 'task.params',
    description: '有参示例任务',
  })
  async ryParams(param1: string, param2: number, param3: boolean) {
    this.logger.log(`执行有参示例任务，参数：${JSON.stringify({ param1, param2, param3 })}`);
  }

  @Task({
    name: 'task.clearTemp',
    description: '清理临时文件',
  })
  async clearTemp() {
    this.logger.log('执行清理临时文件任务');
    // Implement temporary file cleanup logic
  }

  @Task({
    name: 'task.monitorSystem',
    description: '系统状态监控',
  })
  async monitorSystem() {
    this.logger.log('执行系统状态监控任务');
    // Implement system monitoring logic
  }

  @Task({
    name: 'task.backupDatabase',
    description: '数据库备份',
  })
  async backupDatabase() {
    this.logger.log('执行数据库备份任务');
    // Implement database backup logic
  }
}
