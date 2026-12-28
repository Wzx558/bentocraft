import type { PageDocument } from '../types/page';

export function createStarterPage(): PageDocument {
  const now = new Date().toISOString();
  return {
    version: 1,
    meta: {
      pageTitle: '陈叙 · 个人主页',
      pageDescription: '独立设计师与摄影师的模块化个人主页 — 由 BentoCraft 构建',
      footerText: 'Built with BentoCraft · Open Source Personal Page',
    },
    theme: {
      preset: 'cream',
      radius: 'rounded',
    },
    cards: [
      {
        id: 'card-profile-main',
        type: 'profile',
        size: '2x2',
        data: {
          name: '陈叙 / Chen Xu',
          role: '独立产品设计师 · 建筑摄影',
          bio: '关注清晰克制的数字工具与纸质刊物排版。点击任意卡片可直接编辑文字、上传头像或按住拖动自由重组布局。',
          location: '上海 · Shanghai',
          statusText: '开放 2027 Q1 合作',
          avatar: '',
          avatarEmoji: 'CX',
          accentColor: '#141517',
          cardBg: '',
          tags: ['界面设计', '视觉系统', '建筑摄影'],
        },
      },
      {
        id: 'card-link-xhs',
        type: 'link',
        size: '2x1',
        data: {
          platform: 'xiaohongshu',
          title: '小红书 · 设计与生活笔记',
          subtitle: '每周分享极简工具拆解、家居好物与城市扫街记录',
          actionType: 'url',
          url: 'https://www.xiaohongshu.com',
          copyValue: '',
          buttonLabel: '去关注',
          icon: '',
          iconEmoji: 'XH',
          accentColor: '#e1253b',
          cardBg: '',
        },
      },
      {
        id: 'card-link-wechat',
        type: 'link',
        size: '1x1',
        data: {
          platform: 'wechat',
          title: '微信联系',
          subtitle: '点击直接复制',
          actionType: 'copy',
          url: '',
          copyValue: 'chenxu_studio',
          buttonLabel: '复制',
          icon: '',
          iconEmoji: 'WX',
          accentColor: '#0e8345',
          cardBg: '',
        },
      },
      {
        id: 'card-link-email',
        type: 'link',
        size: '1x1',
        data: {
          platform: 'email',
          title: '工作邮箱',
          subtitle: '合作与约稿',
          actionType: 'copy',
          url: '',
          copyValue: 'hello@bentocraft.app',
          buttonLabel: '复制',
          icon: '',
          iconEmoji: 'EM',
          accentColor: '#266df0',
          cardBg: '',
        },
      },
      {
        id: 'card-section-links',
        type: 'section',
        size: '4x1',
        data: {
          title: '作品与常用入口',
          subtitle: '精选公开项目、视频频道与个人专栏，点击即可直达',
        },
      },
      {
        id: 'card-link-github',
        type: 'link',
        size: '2x1',
        data: {
          platform: 'github',
          title: 'GitHub · 开源项目库',
          subtitle: 'BentoCraft 模块化建站工具与设计系统组件源码',
          actionType: 'url',
          url: 'https://github.com',
          copyValue: '',
          buttonLabel: '查看仓库',
          icon: '',
          iconEmoji: 'GH',
          accentColor: '#141517',
          cardBg: '',
        },
      },
      {
        id: 'card-link-bili',
        type: 'link',
        size: '2x1',
        data: {
          platform: 'bilibili',
          title: 'B站 · 设计工作流频道',
          subtitle: '零基础建站演示、排版方法论与摄影后期分享',
          actionType: 'url',
          url: 'https://www.bilibili.com',
          copyValue: '',
          buttonLabel: '看视频',
          icon: '',
          iconEmoji: 'BL',
          accentColor: '#d94878',
          cardBg: '',
        },
      },
    ],
    updatedAt: now,
  };
}

export function createBlankPage(): PageDocument {
  const now = new Date().toISOString();
  return {
    version: 1,
    meta: {
      pageTitle: '我的个人主页',
      pageDescription: '用 BentoCraft 模块化搭建的个人主页',
      footerText: 'Built with BentoCraft',
    },
    theme: {
      preset: 'cream',
      radius: 'rounded',
    },
    cards: [
      {
        id: `card-profile-${Date.now()}`,
        type: 'profile',
        size: '2x2',
        data: {
          name: '你的名字',
          role: '一句话介绍你的身份',
          bio: '点击这张卡片即可修改名称、简介与头像，也可以从左侧栏点选添加微信、小红书、B站或任意网站卡片。',
          location: '所在城市',
          statusText: '欢迎来访',
          avatar: '',
          avatarEmoji: 'ME',
          accentColor: '#141517',
          cardBg: '',
          tags: ['摄影', '阅读'],
        },
      },
    ],
    updatedAt: now,
  };
}
