import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import iconv from 'iconv-lite';

@Injectable()
export class AxiosService {
  constructor(private readonly httpService: HttpService) {}
  /**
   * 获取ip地址信息
   * @param ip
   * @returns
   */
  async getIpAddress(ip: string) {
    try {
      const IP_URL = 'https://whois.pconline.com.cn/ipJson.jsp';
      const response = await this.httpService.axiosRef(`${IP_URL}?ip=${ip}&json=true`, {
        responseType: 'arraybuffer',
        transformResponse: [
          function (data) {
            const str = iconv.decode(data, 'gbk');
            return JSON.parse(str);
          },
        ],
      });
      return response.data.addr;
    } catch (error) {
      return '未知';
    }
  }

  /**
   *
   * @returns []
   */
  async getDeepSeekModelList() {
    console.log('🚀 ~ log process.env.DEEPSEEK_API_KEY ~:', process.env.DEEPSEEK_API_KEY);

    try {
      const response = await this.httpService.axiosRef({
        method: 'get',
        maxBodyLength: Infinity,
        url: 'https://api.deepseek.com/models',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer sk-de8c4daf194b4f489225d33093bc7805`,
        },
      });
      console.log('🚀 ~ log response ~:', response);
      return response.data;
    } catch (error) {
      return '未知';
    }
  }
}
