import { Type } from "@google/genai";

export interface RobotPartInfo {
  id: string;
  name: string;
  hardware: string[];
  software: string[];
  power: string;
  dataFlow: string;
  powerValue: number; // For heatmap (0-100)
}

export const ROBOT_PARTS_DATA: Record<string, RobotPartInfo> = {
  "Head": {
    id: "Head",
    name: "3D 视觉感知头部",
    hardware: ["Intel RealSense 深度相机", "360° 激光雷达", "多目鱼眼相机", "高精度 IMU"],
    software: ["Unitree 自研感知算法", "实时 3D 避障系统", "环境语义识别", "视觉定位与建图"],
    power: "18W",
    powerValue: 30,
    dataFlow: "环境点云数据 -> 中央处理器 -> 路径规划"
  },
  "Chest_MainController": {
    id: "Chest_MainController",
    name: "核心算力中心",
    hardware: ["高性能 AI 算力板 (8核 CPU)", "专用 NPU 加速器", "32GB 运行内存", "高速固态存储"],
    software: ["Unitree 运动控制系统", "深度强化学习框架", "实时任务调度引擎", "安全监控系统"],
    power: "150W",
    powerValue: 90,
    dataFlow: "全局决策与运动指令分发"
  },
  "Left_Arm": {
    id: "Left_Arm",
    name: "左侧灵巧机械臂",
    hardware: ["高扭矩关节电机 (90N.m)", "力反馈传感器", "灵巧手 (可选)", "碳纤维骨架"],
    software: ["高精度力控算法", "碰撞安全保护", "自适应抓取控制"],
    power: "55W",
    powerValue: 65,
    dataFlow: "关节角度/力矩 -> 控制器 -> 驱动反馈"
  },
  "Right_Arm": {
    id: "Right_Arm",
    name: "右侧灵巧机械臂",
    hardware: ["高扭矩关节电机 (90N.m)", "力反馈传感器", "灵巧手 (可选)", "碳纤维骨架"],
    software: ["高精度力控算法", "碰撞安全保护", "自适应抓取控制"],
    power: "55W",
    powerValue: 65,
    dataFlow: "关节角度/力矩 -> 控制器 -> 驱动反馈"
  },
  "Left_Knee": {
    id: "Left_Knee",
    name: "左侧腿部动力单元",
    hardware: ["大扭矩膝关节电机", "足端压力传感器", "高强度铝合金结构"],
    software: ["平衡补偿算法", "步态规划引擎", "地形自适应控制"],
    power: "40W",
    powerValue: 50,
    dataFlow: "地面支撑力 -> 平衡控制器"
  },
  "Right_Knee": {
    id: "Right_Knee",
    name: "右侧腿部动力单元",
    hardware: ["大扭矩膝关节电机", "足端压力传感器", "高强度铝合金结构"],
    software: ["平衡补偿算法", "步态规划引擎", "地形自适应控制"],
    power: "40W",
    powerValue: 50,
    dataFlow: "地面支撑力 -> 平衡控制器"
  },
  "Battery_Module": {
    id: "Battery_Module",
    name: "高能锂电池组",
    hardware: ["9000mAh 高倍率电池", "智能 BMS 管理系统", "快充接口"],
    software: ["能效管理算法", "剩余电量精准估算", "热管理控制"],
    power: "输出: 24V/60A (峰值)",
    powerValue: 85,
    dataFlow: "能源状态 -> 系统监控"
  }
};
