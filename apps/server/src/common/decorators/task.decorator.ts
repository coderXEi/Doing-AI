import { SetMetadata } from '@nestjs/common';

export const TASK_METADATA = 'task_metadata';

export interface TaskMetadata {
  name: string;
  description?: string;
}

// Global task registry
export class TaskRegistry {
  private static instance: TaskRegistry;
  private tasks = new Map<
    string,
    {
      classOrigin: any; // Add class name for finding service instance
      methodName: string;
      metadata: TaskMetadata;
    }
  >();

  private constructor() {}

  static getInstance(): TaskRegistry {
    if (!TaskRegistry.instance) {
      TaskRegistry.instance = new TaskRegistry();
    }
    return TaskRegistry.instance;
  }

  register(target: any, methodName: string, metadata: TaskMetadata) {
    // Get class name
    const classOrigin = target.constructor;
    this.tasks.set(metadata.name, { classOrigin, methodName, metadata });
  }

  getTasks() {
    return Array.from(this.tasks.values());
  }

  getTask(name: string) {
    return this.tasks.get(name);
  }
}

/**
 * Task decorator
 * @param metadata task metadata
 */
export const Task = (metadata: TaskMetadata): MethodDecorator => {
  return (target: any, propertyKey: string | symbol, descriptor: PropertyDescriptor) => {
    // Register to metadata
    SetMetadata(TASK_METADATA, metadata)(target, propertyKey, descriptor);

    // Register to global registry
    TaskRegistry.getInstance().register(target, propertyKey.toString(), metadata);

    return descriptor;
  };
};
