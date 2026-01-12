declare namespace Document {
  namespace plan {
    namespace remove {
      interface Request {}

      interface Response {
        /** 注释 */
        success?: boolean;
        /** 注释 */
        code?: string;
        /** 注释 */
        msg?: string;
        /** data */
        data?: boolean;
      }
    }
    namespace add {
      interface Request {}

      interface Response {
        /** 注释 */
        success?: boolean;
        /** 注释 */
        code?: string;
        /** 注释 */
        msg?: string;
        /** data */
        data?: number;
      }
    }

    namespace generatePlanName {
      interface Request {}

      interface Response {
        /** 注释 */
        success?: boolean;
        /** 注释 */
        code?: string;
        /** 注释 */
        msg?: string;
        /** data */
        data?: number;
      }
    }

    namespace isStudy {
      interface Request {
        needProcess: boolean;
      }

      interface Response {
        /** 注释 */
        success?: boolean;
        /** 注释 */
        code?: string;
        /** 注释 */
        msg?: string;
        /** IStudyVO */
        data?: Data;
      }

      interface Data {
        /** 名称 */
        planName: string;
        /** 计划描述 */
        desc: string;
        /** 周期内任务总数量 */
        cycleTaskCount?: number;
        /** 周期内完成数量 */
        cycleFinishCount?: number;
        /** 学习模式：1周计划，2日计划，3无周期计划,,@seecom.ewt360.learning.service.common.enums.LearnModelEnum */
        learnMode: number;
        /** 路由 */
        route: string;
        h5Route: string;
      }
    }
    namespace list {
      interface Request {
        /** 页容量(Integer) */
        pageSize: string;
        /** 页码(Integer) */
        pageIndex: string;
        /** 状态：0 进行中，1 已完成(Integer) */
        status?: string;
      }

      interface Response {
        /** 注释 */
        success?: boolean;
        /** 注释 */
        code?: string;
        /** 注释 */
        msg?: string;
        /** PageQueryResultExt */
        data?: Data[];
      }

      interface Data {
        /** 业务类型 */
        bizCode: string;
        /** 计划ID */
        planId: string;
        /** 计划名称 */
        planName: string;
        /** 计划开始时间戳 */
        startTime?: number;
        /** 计划结束时间戳 */
        endTime?: number;
        /** 任务总数量 */
        taskAllCount?: number;
        /** 完成数量 */
        finishAllCount?: number;
        /** 完成状态 */
        completeStatus?: boolean;
        /** 最近更新时间 */
        lastUpdateTime?: string;
        /** 计划创建时间 */
        planCreateTime?: string;
        /** 来源类型，1自习计划，2模板计划 */
        sourceType?: number;
        /** 学科名称 */
        subjectName?: string;
      }
    }
    namespace planCount {
      interface Request {}

      interface Response {
        /** 注释 */
        success?: boolean;
        /** 注释 */
        code?: string;
        /** 注释 */
        msg?: string;
        /** AllPlanCountVO */
        data?: Data;
      }

      interface Data {
        /** 进行中计划数 */
        inProgressCount?: number;
        /** 未开始计划数 */
        notStartedCount?: number;
        /** 已截止计划数 */
        expireCount?: number;
      }
    }
  }
}
