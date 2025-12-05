import { Injectable } from '@nestjs/common';
import { ResultData } from 'src/common/utils/result';
import os, { networkInterfaces } from 'node:os';
import path from 'node:path';
import * as nodeDiskInfo from 'node-disk-info';

@Injectable()
export class ServerService {
  async getInfo() {
    // Get CPU information
    const cpu = this.getCpuInfo();
    const mem = this.getMemInfo();
    const sys = {
      computerName: os.hostname(),
      computerIp: this.getServerIP(),
      userDir: path.resolve(__dirname, '..', '..', '..', '..'),
      osName: os.platform(),
      osArch: os.arch(),
    };
    const sysFiles = await this.getDiskStatus();
    const data = {
      cpu,
      mem,
      sys,
      sysFiles,
    };
    return ResultData.ok(data);
  }

  async getDiskStatus() {
    const disks = await nodeDiskInfo.getDiskInfoSync();
    const sysFiles = disks.map((disk: any) => {
      return {
        dirName: disk._mounted,
        typeName: disk._filesystem,
        total: `${this.bytesToGB(disk._blocks)}GB`,
        used: `${this.bytesToGB(disk._used)}GB`,
        free: `${this.bytesToGB(disk._available)}GB`,
        usage: ((disk._used / disk._blocks || 0) * 100).toFixed(2),
      };
    });
    return sysFiles;
  }

  // Get server IP address
  getServerIP() {
    const nets = networkInterfaces();
    for (const name of Object.keys(nets)) {
      for (const net of nets[name]) {
        // Select externally accessible IPv4 address
        if (net.family === 'IPv4' && !net.internal) {
          return net.address;
        }
      }
    }
  }

  getCpuInfo() {
    const cpus = os.cpus();
    const cpuInfo = cpus.reduce(
      (info: any, cpu) => {
        info.cpuNum += 1;
        info.user += cpu.times.user;
        info.sys += cpu.times.sys;
        info.idle += cpu.times.idle;
        info.total += cpu.times.user + cpu.times.sys + cpu.times.idle;
        return info;
      },
      { user: 0, sys: 0, idle: 0, total: 0, cpuNum: 0 },
    );
    const cpu = {
      cpuNum: cpuInfo.cpuNum,
      total: cpuInfo.total,
      sys: ((cpuInfo.sys / cpuInfo.total) * 100).toFixed(2),
      used: ((cpuInfo.user / cpuInfo.total) * 100).toFixed(2),
      wait: 0.0,
      free: ((cpuInfo.idle / cpuInfo.total) * 100).toFixed(2),
    };
    return cpu;
  }

  getMemInfo() {
    // Get total memory
    const totalMemory = os.totalmem();
    // Get free memory
    const freeMemory = os.freemem();
    // Used memory = Total memory - Free memory
    const usedMemory = totalMemory - freeMemory;
    // Usage rate = 1 - Free memory / Total memory
    const memoryUsagePercentage = (((totalMemory - freeMemory) / totalMemory) * 100).toFixed(2);
    const mem = {
      total: this.bytesToGB(totalMemory),
      used: this.bytesToGB(usedMemory),
      free: this.bytesToGB(freeMemory),
      usage: memoryUsagePercentage,
    };
    return mem;
  }

  /**
   * Convert bytes to GB.
   * @param bytes {number} The number of bytes to convert.
   * @returns {string} Returns the converted GB value, rounded to two decimal places.
   */
  bytesToGB(bytes) {
    // Calculate conversion rate from bytes to GB
    const gb = bytes / (1024 * 1024 * 1024);
    // Round result to two decimal places
    return gb.toFixed(2);
  }
}
