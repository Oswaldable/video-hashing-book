// Published chapter titles, opening pages and links to companion projects.
const partTitles = ["开篇","预备知识","无时序的图像哈希学习","基于时序关键帧、音频波谱的视频哈希学习","视频哈希检索系统","结语"];
const chapters = [
  {"no":1,"part":1,"title":"绪论","page":3},
  {"no":2,"part":2,"title":"数学基础","page":25},
  {"no":3,"part":2,"title":"相关技术","page":59},
  {"no":4,"part":3,"title":"强约束下的离散哈希学习","page":157,"method":"SCDH","repo":"scdh","label":"平衡编码与去相关约束"},
  {"no":5,"part":3,"title":"长尾哈希学习","page":188,"method":"LTHNet","repo":"long-tail-hashing","label":"长尾分布下的图像检索"},
  {"no":6,"part":3,"title":"基于语义哈希中心的图像哈希检索","page":218,"method":"SHC","repo":"SHC","label":"语义哈希中心的生成与学习"},
  {"no":7,"part":4,"title":"基于双层语义 Transformer 的视频哈希","page":261,"method":"BeST","repo":"BeST","label":"双层语义 Transformer 与关键帧建模"},
  {"no":8,"part":4,"title":"基于联合声视 Transformer 的视频哈希","page":296,"method":"AVHash","repo":"AVHash","label":"联合声视 Transformer 与跨模态对齐"},
  {"no":9,"part":4,"title":"基于联合声视 Mamba 的视频哈希","page":316,"method":"AVMamba","repo":"AVMamba","label":"状态空间模型与声视信息交互"},
  {"no":10,"part":4,"title":"基于视听多级语义神经结构搜索的视频哈希","page":349,"method":"AV-NAS","repo":"AV-NAS","label":"多级语义网络的架构搜索"},
  {"no":11,"part":4,"title":"基于低比特混合量化与参数高效微调的视频哈希","page":391,"method":"QuFiH","repo":"QuFiH","label":"混合量化与参数高效微调"},
  {"no":12,"part":5,"title":"基于视频哈希编码的电影推荐系统","page":429},
  {"no":13,"part":6,"title":"总结与展望","page":459}
];
