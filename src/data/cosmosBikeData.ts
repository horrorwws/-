/* ==========================================================================
   COSMOS BIKE DOCTOR ("宇宙车医 · E-BIKE 3D 拆解诊断台") DATA & KNOWLEDGE BASE
   Strict separation: confirmed / probable / inferred / unconfirmed
   No fabricated serials, stock, prices, or unverified purchase links.
   ========================================================================== */

export type EvidenceStatus = 'confirmed' | 'probable' | 'inferred' | 'unconfirmed';
export type SafetyRating = 'S' | 'A' | 'B' | 'C';
export type BikeTemplateId = 'mid_ebike' | 'hub_ebike' | 'road_bike' | 'mtb_bike';
export type SystemFilterId = 'all' | 'powertrain' | 'electrical' | 'brakes' | 'drivetrain' | 'suspect';

export interface SourceLink {
  label: string;
  domain: string;
  url: string;
  sourceLevel: 'official_brand' | 'manufacturer' | 'authorized_service' | 'ecommerce_search' | 'community_ref';
  verifiedAt: string;
  relation: string;
  isThirdParty?: boolean;
}

export interface BikePartSpec {
  id: string;
  name: string;
  layer: 'shell_battery' | 'frame_wheels' | 'motor_drivetrain' | 'sensors_brakes';
  system: Exclude<SystemFilterId, 'all' | 'suspect'>;
  explodeOrder: number; // 1..8 sequence
  explodeVector: [number, number, number];
  cameraTarget: [number, number, number];
  cameraOffset: [number, number, number];
  confession: string; // 1-2 sentence first-person monologue
  duty: string;
  abnormalSigns: string[];
  safeChecks: string[];
  forbiddenActions: string[];
  maintenance: string[];
  safetyLevel: '高电压/热风险' | '制动安全关键' | '核心传感/控制' | '机械传动/结构';
  archive: {
    brand: string;
    model: string;
    version: string;
    status: EvidenceStatus;
    evidence: string;
    fitmentNote: string;
    links: SourceLink[];
  };
}

export interface SymptomDiagnosisRule {
  id: string;
  title: string;
  suspectPartIds: string[];
  followUpQuestions: string[];
  searchQueries: string[];
  rating: SafetyRating;
  ratingLabel: string;
  actionConclusion: '可以观察' | '预约门店' | '今天处理' | '不要骑行，安排取送';
  safeToRide: boolean;
  candidates: {
    partId: string;
    partName: string;
    hypothesis: string;
    probability: number;
    evidenceFor: string[];
    evidenceAgainst: string[];
    missingData: string[];
    safeVerify: string;
  }[];
  selfChecks: string[];
  storeScript: string;
}

export const BIKE_TEMPLATES: Record<BikeTemplateId, { label: string; badge: string; note: string }> = {
  mid_ebike: {
    label: '中置 E-BIKE',
    badge: '结构演示',
    note: '中置电机五通集成 + 下管内置电池 + 扭矩传感结构演示模型'
  },
  hub_ebike: {
    label: '轮毂 E-BIKE',
    badge: '结构演示',
    note: '后轮毂直驱/减速电机 + 速度传感结构演示模型'
  },
  road_bike: {
    label: '公路车（COSMOSWORKS 涂装参考）',
    badge: '外观匹配',
    note: '碳纤维一体把 + 电子变速后拨 + 前后油压碟刹（无电助力电池/电机模块）'
  },
  mtb_bike: {
    label: '山地车',
    badge: '结构演示',
    note: '宽胎越野车架 + 长行程前叉 + 大飞轮传动结构演示'
  }
};

export const BIKE_PARTS: BikePartSpec[] = [
  {
    id: 'battery',
    name: '内置锂电池组 (BMS)',
    layer: 'shell_battery',
    system: 'electrical',
    explodeOrder: 1,
    explodeVector: [0, 0.72, 0.48],
    cameraTarget: [0.05, 0.35, 0],
    cameraOffset: [1.3, 0.7, 1.5],
    confession: '“我不是没力气，我只是在很礼貌地告诉你：这个温度，我不干了。”',
    duty: '存储高压直流电能，并通过 BMS 实时监控电芯压差、温度与放电电流，必要时主动限功率保护电芯。',
    abnormalSigns: ['满电后掉电异常快', '连续上坡突然断流或限功率', '充电端口发热、外壳鼓包或有焦糊味'],
    safeChecks: ['观察下管外壳与电池锁扣是否松动、进水或磕碰', '记录掉电发生时的环境温度与电量百分比', '查看仪表是否有低压/温控提示码'],
    forbiddenActions: ['严禁私自拆解电池外壳、刺穿电芯或跨接 BMS', '鼓包/冒烟/焦味/严重进水时严禁充电或继续骑行'],
    maintenance: ['长期存放建议保持 40%–60% 电量于阴凉干燥处', '低温环境骑行前尽量在室内回温，避免满载大电流起步'],
    safetyLevel: '高电压/热风险',
    archive: {
      brand: '待确认（需拍电池铭牌）',
      model: '下管集成式锂电包（48V / 36V 体系待核实）',
      version: '待确认',
      status: 'unconfirmed',
      evidence: '照片仅可见下管轮廓，无法读取电芯品牌、额定容量与 BMS 固件版本',
      fitmentNote: '我知道它住在哪，但不知道它身份证。请补拍电池标签、铭牌或购车合格证。',
      links: [
        {
          label: '整车官方售后与电池支持检索',
          domain: 'baidu.com / 官方检索',
          url: 'https://www.baidu.com/s?wd=COSMOSWORKS+%E5%AE%98%E6%96%B9+%E5%94%AE%E5%90%8E+%E4%BF%9D%E4%BF%AE',
          sourceLevel: 'ecommerce_search',
          verifiedAt: '2026-12-18 14:00',
          relation: '官方售后检索入口（待实车铭牌确认）',
          isThirdParty: true
        }
      ]
    }
  },
  {
    id: 'frame_shell',
    name: '碳纤维下管与护壳',
    layer: 'shell_battery',
    system: 'powertrain',
    explodeOrder: 2,
    explodeVector: [0, 0.52, -0.36],
    cameraTarget: [0, 0.45, 0],
    cameraOffset: [1.6, 0.6, 1.8],
    confession: '“表面那道小划痕不算什么，真正怕的是摔车后看不见的层间暗伤。”',
    duty: '整车结构承载主骨架，保护内部线束、电池仓与五通安装座。',
    abnormalSigns: ['摔车后车架异响或按压有清脆“咔哒”声', '下管护盖松动进泥水'],
    safeChecks: ['目视检查头管、五通及后下叉焊接/碳纤表面是否有裂纹或起皮', '检查电池仓防水胶条是否完整'],
    forbiddenActions: ['禁止在发现碳纤裂纹或结构变形后继续高强度骑行', '禁止暴力夹持碳纤维车架管壁'],
    maintenance: ['洗车后擦干电池仓接口，避免高压水枪直冲五通与头管轴承'],
    safetyLevel: '机械传动/结构',
    archive: {
      brand: 'COSMOSWORKS（外观涂装可见）',
      model: '气动碳纤维车架（演示参考：VAPOR / 公路车结构）',
      version: '涂装可见，具体年份批次待确认',
      status: 'probable',
      evidence: '下管可见 COSMOSWORKS 字样，具体车架编号需读取五通底部序列号',
      fitmentNote: '型号适配、保修政策以官方及购买凭证为准。',
      links: [
        {
          label: 'COSMOSWORKS 官方配置检索',
          domain: 'baidu.com',
          url: 'https://www.baidu.com/s?wd=COSMOSWORKS+%E8%BD%A6%E6%9E%B6+%E5%AE%98%E6%96%B9%E9%85%8D%E7%BD%AE',
          sourceLevel: 'ecommerce_search',
          verifiedAt: '2026-12-18 14:00',
          relation: '第三方检索结果',
          isThirdParty: true
        }
      ]
    }
  },
  {
    id: 'wheels',
    name: '碳纤维气动轮组与外胎',
    layer: 'frame_wheels',
    system: 'drivetrain',
    explodeOrder: 3,
    explodeVector: [0.65, -0.18, 0.35],
    cameraTarget: [0.65, -0.22, 0],
    cameraOffset: [1.5, 0.3, 1.8],
    confession: '“每次过减速带我都替辐条捏把汗，胎压不够第一个受伤的是我。”',
    duty: '承担整车滚动载荷与抓地力，通过花鼓与棘轮传递驱动力与制动力矩。',
    abnormalSigns: ['骑行偏摆、蹭碟声随轮转周期性出现', '起步或过坑时辐条金属崩响', '胎面鼓包或划口'],
    safeChecks: ['抬起车轮空转观察是否左右偏摆', '捏按外胎或用胎压表核对胎压是否低于标注下限', '检查快拆/桶轴锁紧状态'],
    forbiddenActions: ['轮圈明显开裂或断辐条时不要高速下坡', '不要在无张力计的情况下盲目拧紧单根辐条'],
    maintenance: ['出行前检查胎压（参照外胎侧壁 PSI 标注）', '定期检查花鼓轴向旷量'],
    safetyLevel: '机械传动/结构',
    archive: {
      brand: 'ILLUSION / 马牌 (参考图片附带配置)',
      model: 'C40/C50 气动轮组 + GP TR 32C（图片仅供涂装参考，实车待核对）',
      version: '需实拍轮圈标贴确认',
      status: 'inferred',
      evidence: '参考图文提及 ILLUSION C40/C50 与 32C 外胎，实车配置以车架铭牌/订单为准',
      fitmentNote: '外胎规格与轮组兼容需以实车框高与内宽为准。',
      links: [
        {
          label: 'Continental 官网技术支持',
          domain: 'continental-tires.com',
          url: 'https://www.continental-tires.com/products/b2c/bicycle/',
          sourceLevel: 'manufacturer',
          verifiedAt: '2026-12-18 14:00',
          relation: '外胎原厂技术支持参考',
          isThirdParty: false
        }
      ]
    }
  },
  {
    id: 'brakes',
    name: '油压碟刹卡钳、刹车片与盘片',
    layer: 'sensors_brakes',
    system: 'brakes',
    explodeOrder: 4,
    explodeVector: [-0.62, -0.15, 0.42],
    cameraTarget: [0.75, -0.22, 0.12],
    cameraOffset: [1.3, 0.25, 1.1],
    confession: '“我叫得尖，不代表我在唱歌。”',
    duty: '将手部捏刹制动力通过油压/线拉放大至夹器与盘片摩擦面，负责关键减速与紧急制动。',
    abnormalSigns: ['雨后或洗车后尖锐啸叫', '刹把捏到底制动距离明显拉长', '刹车时前叉剧烈抖动或盘面发黑'],
    safeChecks: ['静止推行测试前后刹能否抱死', '手电照射卡钳缝隙观察来令片厚度是否低于 1mm', '观察盘面是否有油渍反光'],
    forbiddenActions: ['绝对禁止往刹车盘或来令片喷涂除锈剂/润滑油', '刹车失效或严重油污时禁止骑行或自行打磨石棉/树脂片'],
    maintenance: ['碟片清洁仅可使用专用碟刹清洗剂与无尘纸', '油刹手感变软或行程变长需安排门店排气换油'],
    safetyLevel: '制动安全关键',
    archive: {
      brand: 'Shimano（随 105 Di2 套件推测）',
      model: '105 油压碟刹 / 冰散热盘片（待实拍卡钳型号确认）',
      version: '待确认',
      status: 'probable',
      evidence: '图片可见中锁散热碟片外观，具体型号需拍卡钳本体印字',
      fitmentNote: '来令片型号（L05A / K05S 等）必须与卡钳本体严格匹配。',
      links: [
        {
          label: 'Shimano 官方技术手册站',
          domain: 'si.shimano.com',
          url: 'https://si.shimano.com/',
          sourceLevel: 'manufacturer',
          verifiedAt: '2026-12-18 14:00',
          relation: '原厂官方手册入口',
          isThirdParty: false
        }
      ]
    }
  },
  {
    id: 'drivetrain',
    name: '电子后拨、链条与飞轮传动',
    layer: 'motor_drivetrain',
    system: 'drivetrain',
    explodeOrder: 5,
    explodeVector: [-0.72, -0.35, -0.36],
    cameraTarget: [-0.68, -0.24, -0.12],
    cameraOffset: [-1.4, 0.3, 1.3],
    confession: '“每次不收脚硬换挡的时候，我牙齿都在打颤。”',
    duty: '通过变速机构精准切换齿比，将踩踏力与电机扭矩传递至后轮。',
    abnormalSigns: ['大功率踩踏时跳齿、打滑或掉链', '特定挡位异响、半天切不上挡', '摔车后后拨向内歪斜'],
    safeChecks: ['观察链条是否明显生锈、干涩或卡节', '从正后方观察后拨导轮是否与飞轮片垂直（排查尾钩是否变形）', '检查电子变速指示灯电量'],
    forbiddenActions: ['后拨歪斜时切勿强行切换到最大飞轮片（可能卷入辐条）', '禁止在未确认原因时自行掰动电子后拨连杆'],
    maintenance: ['每 200–300 公里清洁链条并滴注专用链条油', '使用链条卡尺检查拉长率，超过 0.75% 及时更换避免啃坏飞轮'],
    safetyLevel: '机械传动/结构',
    archive: {
      brand: 'Shimano',
      model: '105 Di2 12速电子变速（参考图片配置单）',
      version: 'R7150 / R7170 体系（待实车后拨丝印确认）',
      status: 'probable',
      evidence: '参考配置标注禧玛诺 105 Di2 12 级电子变速，图片可见电子后拨结构',
      fitmentNote: '电变固件与 E-TUBE 诊断需配合官方 App 或授权车店。',
      links: [
        {
          label: 'Shimano 105 Di2 官方支持',
          domain: 'bike.shimano.com',
          url: 'https://bike.shimano.com/',
          sourceLevel: 'manufacturer',
          verifiedAt: '2026-12-18 14:00',
          relation: '原厂官网与兼容性说明',
          isThirdParty: false
        }
      ]
    }
  },
  {
    id: 'mid_motor',
    name: '中置电机总成',
    layer: 'motor_drivetrain',
    system: 'powertrain',
    explodeOrder: 6,
    explodeVector: [0, -0.58, 0.25],
    cameraTarget: [0, -0.26, 0],
    cameraOffset: [1.1, 0.35, 1.2],
    confession: '“连续爬坡我不怕累，怕的是散热跟不上还被一路地板油。”',
    duty: '作为动力核心将电能高效转化为曲柄辅助扭矩，内置减速齿轮与温度保护探头。',
    abnormalSigns: ['持续爬坡后助力明显衰减', '曲柄踩踏伴随周期性金属敲击声或嗡鸣', '外壳异常烫手'],
    safeChecks: ['轻触电机外壳感受是否异常过热（注意防烫）', '检查电机吊耳固定螺栓是否松动', '记录是否伴有温度或过流故障码'],
    forbiddenActions: ['严禁普通用户打开电机密封端盖或破坏防水胶圈', '出现金属撞击声或焦味时禁止继续踩踏助力'],
    maintenance: ['高坡度爬坡善用轻齿比高踏频，避免低踏频高负载闷转过热', '涉水后避免浸没五通中轴位置'],
    safetyLevel: '高电压/热风险',
    archive: {
      brand: 'BAFANG / 待实车铭牌确认',
      model: 'M820 / 同级轻量中置电机（结构演示参考）',
      version: '待确认（公路车模板无电机）',
      status: 'inferred',
      evidence: '仅作 E-BIKE 中置结构演示；若为纯人力公路车则不包含此动力部件',
      fitmentNote: '电机与车架五通接口属专车专用，更换与拆装必须由授权售后执行。',
      links: [
        {
          label: 'BAFANG 八方官方支持',
          domain: 'bafang-e.com',
          url: 'https://www.bafang-e.com/en/oem-area/support/',
          sourceLevel: 'manufacturer',
          verifiedAt: '2026-12-18 14:00',
          relation: '原厂支持检索参考',
          isThirdParty: false
        }
      ]
    }
  },
  {
    id: 'controller',
    name: '整车控制器 (MCU)',
    layer: 'sensors_brakes',
    system: 'electrical',
    explodeOrder: 7,
    explodeVector: [0.38, -0.45, -0.45],
    cameraTarget: [0.05, -0.18, -0.05],
    cameraOffset: [1.1, 0.4, 1.3],
    confession: '“电池在喊热、传感器在抖、你还在拧油门，我只能先切保护模式了。”',
    duty: '整车神经中枢，实时融合踏频/扭矩/速度信号与电池状态，精准输出三相电流驱动电机。',
    abnormalSigns: ['通电屏幕亮但完全不助力', '助力输出卡顿或报错通信故障', '热保护降功率后重启恢复'],
    safeChecks: ['记录屏幕显示的数字/字母故障代码', '检查可见主干线防水插头是否松脱或插歪', '停车断电冷却 10 分钟观察是否恢复'],
    forbiddenActions: ['严禁短接插头、破线改装、刷写第三方限速解除固件'],
    maintenance: ['保持线束走线顺畅，避免把立大幅度转向拉扯主线'],
    safetyLevel: '高电压/热风险',
    archive: {
      brand: '随电机与整车体系匹配',
      model: '集成式正弦波控制器（待读码确认）',
      version: '固件版本待连接诊断读取',
      status: 'unconfirmed',
      evidence: '控制器藏于五通/下管内部，照片不可见，需官方售后读取固件版本',
      fitmentNote: '不可跨品牌混用控制器。',
      links: [
        {
          label: '官方服务与读码预约检索',
          domain: 'baidu.com',
          url: 'https://www.baidu.com/s?wd=E-BIKE+%E6%8E%A7%E5%88%B6%E5%99%A8+%E6%95%85%E9%9A%9C%E7%A0%81+%E5%AE%98%E6%96%B9%E5%94%AE%E5%90%8E',
          sourceLevel: 'ecommerce_search',
          verifiedAt: '2026-12-18 14:00',
          relation: '第三方检索参考',
          isThirdParty: true
        }
      ]
    }
  },
  {
    id: 'sensors',
    name: '扭矩 / 速度传感器与线束',
    layer: 'sensors_brakes',
    system: 'electrical',
    explodeOrder: 8,
    explodeVector: [-0.42, -0.45, 0.55],
    cameraTarget: [-0.25, -0.22, 0.1],
    cameraOffset: [1.2, 0.35, 1.3],
    confession: '“你踩得多狠，我本来都知道。现在磁铁偏了一毫米，我开始怀疑自己了。”',
    duty: '采集脚踏扭矩与后轮磁钢速度脉冲，决定助力介入时机、顺滑度与速度上限。',
    abnormalSigns: ['助力忽强忽弱、起步突然前窜或踏空', '仪表车速显示为 0 或跳变'],
    safeChecks: ['检查后下叉磁钢与感应探头间距是否错位、沾满铁屑泥沙', '检查可见防水插头箭头标记是否对齐插紧'],
    forbiddenActions: ['禁止自行撬动五通内部扭矩传感环或尝试磁铁改位解除限速'],
    maintenance: ['雨骑后擦拭后轮速度磁钢与感应器表面泥污'],
    safetyLevel: '核心传感/控制',
    archive: {
      brand: '随中置/轮毂系统原厂配套',
      model: '双边力矩传感器 + 霍尔测速探头',
      version: '待确认',
      status: 'inferred',
      evidence: '依赖拆检或连接整车诊断仪验证电压输出曲线',
      fitmentNote: '标定必须静置无踩踏上电，异常漂移需回店重新标定。',
      links: [
        {
          label: '传感器与线束排查检索',
          domain: 'baidu.com',
          url: 'https://www.baidu.com/s?wd=%E7%94%B5%E5%8A%A9%E5%8A%9B+%E6%89%AD%E7%9F%A9%E4%BC%A0%E6%84%9F%E5%99%A8+%E6%A0%87%E5%AE%9A',
          sourceLevel: 'ecommerce_search',
          verifiedAt: '2026-12-18 14:00',
          relation: '第三方检索参考',
          isThirdParty: true
        }
      ]
    }
  }
];

export const EIGHT_SYMPTOMS: SymptomDiagnosisRule[] = [
  {
    id: 'uphill_power_loss',
    title: '上坡突然没劲',
    suspectPartIds: ['battery', 'mid_motor', 'controller', 'sensors'],
    followUpQuestions: [
      '是否发生在连续爬坡、高负载或环境高温/低温下？',
      '停车熄火冷却 5–10 分钟后，助力是否有所恢复？',
      '仪表屏幕是否出现闪烁报警或数字故障码？'
    ],
    searchQueries: [
      'COSMOSWORKS E-BIKE 官方配置 售后',
      '中置电机 上坡降功率 热保护 官方说明',
      '锂电池 BMS 低温 高负载限功率'
    ],
    rating: 'B',
    ratingLabel: 'B｜尽快预约门店检测',
    actionConclusion: '预约门店',
    safeToRide: true,
    candidates: [
      {
        partId: 'battery',
        partName: '内置锂电池组 (BMS)',
        hypothesis: '高负载爬坡或低温触发电压骤降 / BMS 主动限功率保护',
        probability: 0.44,
        evidenceFor: ['典型表现为大电流爬坡时突然掉力，歇车后电压回升可短暂恢复'],
        evidenceAgainst: ['若平路低负载也完全无助力，则更偏向线束或传感器断开'],
        missingData: ['发生瞬间的剩余电量 %', '电池铭牌电压/电芯温度日志'],
        safeVerify: '安全平地低速复测一次，记录仪表电压/电量是否跳降。'
      },
      {
        partId: 'mid_motor',
        partName: '中置电机 & 控制器热保护',
        hypothesis: '重齿比低踏频爬坡导致电机绕组或控制器温升触发降功率',
        probability: 0.34,
        evidenceFor: ['热降功率在停车降温后通常明显恢复'],
        evidenceAgainst: ['冷车刚出发即无力则基本排除热保护'],
        missingData: ['电机外壳体感温升', '是否使用重齿比低踏频'],
        safeVerify: '停车冷却 10 分钟，改用轻齿比（大飞轮）高踏频试骑平缓坡段。'
      },
      {
        partId: 'sensors',
        partName: '扭矩 / 速度传感器',
        hypothesis: '力矩信号漂移或接触不良导致控制器误判踩踏意图',
        probability: 0.22,
        evidenceFor: ['若伴随车速跳变或踏空感，传感器嫌疑上升'],
        evidenceAgainst: ['纯温度相关性故障较少仅由磁钢引起'],
        missingData: ['仪表速度显示是否稳定', '可见防水插头紧固状态'],
        safeVerify: '观察平路匀速骑行时车速数值与助力曲线是否连续。'
      }
    ],
    selfChecks: [
      '安全停车、关闭电源并等待 5–10 分钟冷却，切勿触摸过热电机金属壳。',
      '拍照记录仪表当前电量、故障码与发生坡度/环境温度。',
      '在安全平地用轻齿比低速测试一次，如再次立即限功率或伴随异响/焦味则停止骑行。'
    ],
    storeScript: '我这辆车在连续上坡后出现助力下降，停车降温后有所恢复；屏幕没有明确故障码，电池未见鼓包。希望确认是否与热保护、电池压降、扭矩信号或控制器有关。'
  },
  {
    id: 'chain_skip',
    title: '跳齿 / 掉链',
    suspectPartIds: ['drivetrain', 'wheels'],
    followUpQuestions: ['仅在重踩加速还是特定几个小飞轮片跳齿？', '近期是否经历过右侧倒车或搬运磕碰后拨？'],
    searchQueries: ['Shimano 105 Di2 跳齿 尾钩校准 官方手册', '12速链条磨损 0.75% 飞轮更换'],
    rating: 'B',
    ratingLabel: 'B｜尽快预约调校',
    actionConclusion: '预约门店',
    safeToRide: true,
    candidates: [
      {
        partId: 'drivetrain',
        partName: '后拨 / 尾钩与链条飞轮磨损',
        hypothesis: '尾钩轻微弯曲导致定位偏移，或链条拉长与常用飞轮齿形不匹配',
        probability: 0.62,
        evidenceFor: ['特定挡位反复喀哒异响或大扭力跳齿高度吻合传动磨损/错位'],
        evidenceAgainst: ['如果完全换不了挡，需检查电变电池电量'],
        missingData: ['链条实际拉长率（卡尺测量）', '正后方尾钩垂直度'],
        safeVerify: '推车正后方目视检查后拨导轮是否与飞轮平行；轻踩避免猛蹬。'
      },
      {
        partId: 'wheels',
        partName: '后轮塔基棘轮卡滞',
        hypothesis: '塔基棘爪润滑失效导致高扭矩下空踩一格',
        probability: 0.24,
        evidenceFor: ['感觉像突然踏空半圈而非链条跳到邻片'],
        evidenceAgainst: ['若伴随明显链条上下蹿动则多为后拨/飞轮问题'],
        missingData: ['空转滑行声音是否均匀'],
        safeVerify: '架起后轮轻转观察链条是否走偏。'
      }
    ],
    selfChecks: [
      '停车查看后拨及尾钩是否有肉眼可见歪斜，勿强行挂入最大飞轮。',
      '检查链条表面是否严重缺油干涩或有卡死僵硬链节。',
      '切换至中间平顺挡位低功率缓行，避免站立摇车重踩。'
    ],
    storeScript: '车辆在发力踩踏时出现跳齿/链条不顺，希望帮忙用尾钩校准仪检查垂直度，并用卡尺测一下链条拉长率与飞轮磨损情况。'
  },
  {
    id: 'brake_squeal',
    title: '刹车尖叫',
    suspectPartIds: ['brakes', 'wheels'],
    followUpQuestions: ['是否刚洗车/淋雨，或链条喷油时可能溅到碟盘？', '刹车手感是否变软、捏到底，或伴随制动距离明显拉长？'],
    searchQueries: ['油压碟刹 异响 盘片污染 官方维护', 'Shimano 碟刹 来令片 磨损极限'],
    rating: 'A',
    ratingLabel: 'A｜24小时内检查制动（若刹不住立即停用 S）',
    actionConclusion: '今天处理',
    safeToRide: false,
    candidates: [
      {
        partId: 'brakes',
        partName: '刹车片硬化 / 盘面油污污染',
        hypothesis: '盘面沾染链条油/路面油膜，或潮湿/来令片接近磨损极限引发高频啸叫',
        probability: 0.68,
        evidenceFor: ['尖叫伴随制动力下降高度符合油污或来令片碳化'],
        evidenceAgainst: ['仅雨天潮湿刚起步叫两声、干燥后即消失则多为水膜震动'],
        missingData: ['来令片剩余厚度', '盘片表面是否发黑反光'],
        safeVerify: '下车推行捏紧刹车确认前后轮能否稳固锁止，不可仅靠听声音判断。'
      },
      {
        partId: 'wheels',
        partName: '卡钳偏斜或碟片轻微变形',
        hypothesis: '快拆/桶轴未锁紧或撞击导致盘片局部蹭碟',
        probability: 0.32,
        evidenceFor: ['周期性“沙沙”蹭碟声与车轮旋转同步'],
        evidenceAgainst: ['仅捏刹瞬间啸叫多在摩擦副表面'],
        missingData: ['桶轴锁紧力矩'],
        safeVerify: '架起车轮空转观察盘片在卡钳缝隙内是否左右晃动。'
      }
    ],
    selfChecks: [
      '先在静止推行状态下分别测试前刹与后刹制动力，若刹不住立即停骑（升级为 S 级）。',
      '目视检查来令片厚度与盘片表面有无油污，严禁喷涂任何润滑剂或自行打磨。',
      '检查前后桶轴/快拆是否完全锁紧。'
    ],
    storeScript: '刹车出现尖叫且需要确认制动余量，请帮检查来令片厚度、盘面是否油污污染以及卡钳对中情况。'
  },
  {
    id: 'assist_fluctuate',
    title: '助力忽强忽弱',
    suspectPartIds: ['sensors', 'controller', 'battery'],
    followUpQuestions: ['起步瞬间是否会窜动，或匀速踩踏时断断续续？', '仪表显示速度是否同步出现乱跳？'],
    searchQueries: ['扭矩传感器 助力不稳 排查', 'E-BIKE 测速磁钢 偏位'],
    rating: 'B',
    ratingLabel: 'B｜尽快预约排查传感与接插件',
    actionConclusion: '预约门店',
    safeToRide: true,
    candidates: [
      {
        partId: 'sensors',
        partName: '扭矩 / 速度传感器信号异常',
        hypothesis: '测速磁钢偏位或力矩传感器零点漂移导致控制算法输出抖动',
        probability: 0.56,
        evidenceFor: ['起步窜动与助力波动是传感异常典型表现'],
        evidenceAgainst: ['若伴随全车屏幕闪断则重点查电池接口'],
        missingData: ['仪表速度实时读数稳定性'],
        safeVerify: '在空旷平路低档位匀速踩踏，观察仪表速度与助力条是否同频跳动。'
      },
      {
        partId: 'controller',
        partName: '主干防水插头接触不良',
        hypothesis: '颠簸路段线束接插件轻微虚接引发信号丢包',
        probability: 0.28,
        evidenceFor: ['过减速带后瞬间出现助力波动'],
        evidenceAgainst: ['平路静止起步即窜动更偏向力矩零点问题'],
        missingData: ['线束插头氧化/水汽状况'],
        safeVerify: '关机后目视检查车把及五通外露防水插头是否对齐插牢。'
      }
    ],
    selfChecks: [
      '关机后查看车把出线与后轮测速磁钢表面有无泥沙或明显错位。',
      '在低助力档位开阔平地短距测试，留意是否与颠簸或特定踏频相关。',
      '不要自行拆动五通力矩环，记录症状出现视频供门店复核。'
    ],
    storeScript: '骑行时助力输出忽强忽弱，希望检查测速探头位置、线束接插件并重做一次扭矩传感器静态标定。'
  },
  {
    id: 'fast_drain',
    title: '满电但掉电很快',
    suspectPartIds: ['battery', 'controller'],
    followUpQuestions: ['是否处于低温环境（<10°C），或长期满电/亏电存放？', '充电器是否很快跳绿灯？'],
    searchQueries: ['锂电池 容量衰减 电芯均衡 官方检测', 'E-BIKE 低温续航衰减'],
    rating: 'B',
    ratingLabel: 'B｜建议安排电池容量与内阻检测',
    actionConclusion: '预约门店',
    safeToRide: true,
    candidates: [
      {
        partId: 'battery',
        partName: '电芯压差 / 低温活性下降',
        hypothesis: '低温内阻增大或单串电芯提前触及截止电压导致表显快速掉格',
        probability: 0.64,
        evidenceFor: ['满电很快掉至 50% 以下通常与电芯不均衡或老化有关'],
        evidenceAgainst: ['若伴随胎压极低或刹车拖磨，机械阻力也会显著吃电'],
        missingData: ['循环次数', '充电时长与环境温度'],
        safeVerify: '先确认轮组转动无蹭碟拖磨、胎压正常，再记录一次完整平路续航公里数。'
      }
    ],
    selfChecks: [
      '检查充电器与车辆接口温度是否正常，勿在异常发热时强行续充。',
      '抬起前后轮确认没有明显刹车拖磨增加额外耗电。',
      '记录满电到 20% 的实际行驶里程与环境温度。'
    ],
    storeScript: '满电后续航下降较明显，希望连接官方诊断设备读取电池循环次数、电芯压差与健康度。'
  },
  {
    id: 'motor_noise',
    title: '电机异响',
    suspectPartIds: ['mid_motor', 'drivetrain', 'frame_shell'],
    followUpQuestions: ['仅踩踏时响，还是空转滑行也响？', '声音是规律“咔哒”还是高频尖锐金属摩擦？'],
    searchQueries: ['中置电机 异响 固定螺栓 扭矩', '五通异响 vs 电机内部齿轮'],
    rating: 'A',
    ratingLabel: 'A｜24小时内处理（金属撞击立即停骑）',
    actionConclusion: '今天处理',
    safeToRide: false,
    candidates: [
      {
        partId: 'mid_motor',
        partName: '电机固定件松动或内部齿轮磨损',
        hypothesis: '电机吊耳螺栓扭矩衰减引发大扭力共振，或内部行星齿轮/轴承干磨',
        probability: 0.52,
        evidenceFor: ['大脚发力瞬间异响常见于吊耳松动或轴系旷量'],
        evidenceAgainst: ['若关闭助力纯人力踩踏完全同声响，则更可能来自脚踏/中轴/座管'],
        missingData: ['关闭助力纯踩踏对比结果'],
        safeVerify: '关闭电助力在平地轻踩对比异响是否消失，不要自行拆电机端盖。'
      }
    ],
    selfChecks: [
      '关闭电助力在安全平地轻踩一圈，区分是纯机械脚踏异响还是电机加载异响。',
      '检查脚踏、曲柄锁紧螺母及水壶架等外围件是否松动产生共振。',
      '若存在金属撞击感、卡滞或焦味，立即停用并联系售后。'
    ],
    storeScript: '中置五通区域在发力时有异响，已做纯人力对比测试，希望按官方力矩复紧电机吊耳螺栓并排查轴承/传动。'
  },
  {
    id: 'no_start',
    title: '通电但完全不启动',
    suspectPartIds: ['battery', 'controller', 'brakes', 'sensors'],
    followUpQuestions: ['屏幕是否点亮？刹把断电开关是否处于回弹不到位状态？', '最近是否经历淋雨或高压洗车？'],
    searchQueries: ['E-BIKE 通电不走 刹车断电开关 故障码', 'BMS 休眠 唤醒'],
    rating: 'A',
    ratingLabel: 'A｜24小时内排查（进水风险先断电）',
    actionConclusion: '今天处理',
    safeToRide: false,
    candidates: [
      {
        partId: 'controller',
        partName: '保护电路 / 刹车断电常闭触发',
        hypothesis: '刹把断电微动开关未复位、进水保护或控制器通信中断',
        probability: 0.48,
        evidenceFor: ['屏幕亮但不输出助力，刹车断电信号锁死极为常见'],
        evidenceAgainst: ['若屏幕完全不亮则首先排查电池锁扣接触与电源保险'],
        missingData: ['屏幕显示图标（如感叹号/刹车符号）'],
        safeVerify: '轻拨前后刹把确认完全回弹；检查电池锁是否咔哒锁死。'
      },
      {
        partId: 'battery',
        partName: '电池输出端子接触不良 / BMS 保护锁死',
        hypothesis: '端子氧化、未完全插到位或过流保护进入休眠',
        probability: 0.36,
        evidenceFor: ['插拔充电器短暂唤醒往往指向 BMS 休眠或接触压降'],
        evidenceAgainst: ['屏幕常亮且电量显示正常时通常可排除主电源全断'],
        missingData: ['淋雨或洗车史'],
        safeVerify: '关机检查外露电池锁位，切勿用金属物触碰或短接电极端子。'
      }
    ],
    selfChecks: [
      '确认前后刹把完全回弹，查看屏幕是否有刹车锁定图标或错误码。',
      '如有淋雨/高压洗车史，先关机置于干燥通风处静置，勿反复强行上电。',
      '严禁自行拆解电池或短接插头测试输出。'
    ],
    storeScript: '车辆通电后无法输出助力，已确认刹把回弹，希望用官方诊断工具读取通信与保护状态码。'
  },
  {
    id: 'post_crash',
    title: '摔车后出现异常',
    suspectPartIds: ['brakes', 'wheels', 'drivetrain', 'frame_shell', 'battery'],
    followUpQuestions: ['车体哪一侧着地？前叉、车架或电池外壳有无明显磕痕？', '目前刹车手感、车轮摆动及转向是否顺畅？'],
    searchQueries: ['碳纤维车架 摔车后 安全检查', '锂电池 跌落磕碰 安全检测'],
    rating: 'S',
    ratingLabel: 'S｜先停用并完成安全排查（有损伤勿骑）',
    actionConclusion: '不要骑行，安排取送',
    safeToRide: false,
    candidates: [
      {
        partId: 'brakes',
        partName: '刹车系统 & 轮组撞击偏移',
        hypothesis: '碟片变形蹭碟、油管接头渗油或桶轴偏移',
        probability: 0.42,
        evidenceFor: ['摔车后第一时间必须确认制动完整与轮组不偏摆'],
        evidenceAgainst: ['仅轻微擦伤把带时需重点核对车把/把立扭矩'],
        missingData: ['撞击部位照片', '前叉与车架细节图'],
        safeVerify: '推行捏刹检查制动力与油管渗漏，勿上车高速试骑。'
      },
      {
        partId: 'battery',
        partName: '电池外壳撞击隐伤 & 车架结构',
        hypothesis: '剧烈撞击可能导致碳纤维内部分层或电池固定仓变形',
        probability: 0.35,
        evidenceFor: ['结构与高压电池安全优先级永远高于动力体验'],
        evidenceAgainst: ['静止无异样仍需专业检查不可侥幸'],
        missingData: ['下管底部与右侧后拨细节照片'],
        safeVerify: '立即停止通电与充电，拍摄受损部位并联系官方售后评估。'
      }
    ],
    selfChecks: [
      '不要立刻骑行！先关闭整车电源，远离易燃物检查电池仓有无变形、开裂或异味。',
      '推行检查前后刹车能否稳固刹停、车把转向有无卡滞或偏斜。',
      '拍摄车架、后拨、轮组、碟刹四张清晰照片，联系官方售后或安排取送检测。'
    ],
    storeScript: '车辆发生摔车后出现异常，目前未强行骑行，希望优先对刹车、车架结构、后拨尾钩及电池仓安全做全面检测。'
  }
];
