import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody } from '@nestjs/swagger';

import { ProviderService } from './provider.service';
import { CreateProviderDto } from './dto/provider.dto';
import { NotRequireAuth } from 'src/module/system/user/user.decorator';
import { ChatDeepSeek } from '@langchain/deepseek';

@ApiTags('文档管理')
// No authentication required for AI provider module
@NotRequireAuth()
@Controller('ai/provider')
export class ProviderController {
  constructor(private readonly providerService: ProviderService) {}

  @ApiOperation({ summary: 'AI-列表' })
  @ApiBody({ type: CreateProviderDto, required: true })
  @Get('/invoke')
  async deepseek(@Query() query: any): Promise<any> {
    const llm = new ChatDeepSeek({
      model: 'deepseek-reasoner',
      temperature: 0,
    });
    return await llm.invoke('你好');
  }
}
