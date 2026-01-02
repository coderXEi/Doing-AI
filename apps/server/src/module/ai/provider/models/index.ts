import { DeepSeekProvider } from './deepseek';
import Doing, { planCardModels } from './doing';
import Github from './github';

const ProviderModels: Record<string, any> = {
  deepseek: DeepSeekProvider,
  doing: Doing,
  github: Github,
};

export default ProviderModels;
