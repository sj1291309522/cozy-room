# Cozy Room · 我的小屋

[**在线体验**](https://sj1291309522.github.io/cozy-room/) · [English](README.en.md) · [手机预览](mobile.png) · [参与开发](CONTRIBUTING.md) · [反馈问题](https://github.com/sj1291309522/cozy-room/issues/new/choose)

[![CI](https://github.com/sj1291309522/cozy-room/actions/workflows/ci.yml/badge.svg)](https://github.com/sj1291309522/cozy-room/actions/workflows/ci.yml) [![MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

从客厅、卧室或工作室开始，挑选 30 款家具和摆件，自由调整灯光，导出 2048 × 2048 PNG。所有模型由代码生成，房间保存在本机浏览器，无需后端或账号。

![休闲客厅桌面预览](preview.png)

第一次体验可以试试把马克杯放到写字桌上，选中桌子按 R 旋转，再切换到黄昏查看光影。

## 本地运行

使用 Node.js 22.12+ 和 npm，浏览器需支持 WebGL 2。

```sh
git clone https://github.com/sj1291309522/cozy-room.git
cd cozy-room
npm ci
npm run dev
```

打开终端输出的本地地址，默认是 http://localhost:5173 。使用同一浏览器和地址重新打开可恢复最近一次布置。清除网站数据会删除存档。

## 布置小屋

- 从休闲客厅、温馨卧室和独居工作室中选择模板。切换后可撤销。
- 从底部目录点击添加物品，拖动摆放。红色代表无法摆放，松手后自动复位。小件可放在桌柜表面，也会跟随桌柜移动。
- 选中物品可旋转、复制、换色、替换或删除。替换时再点击目录中的新物品。装修面板可更改墙面和地板颜色。
- 拖动空白处或按住右键环绕观察，滚轮或双指缩放。右侧可切换清晨、午后、黄昏和夜晚，调节亮度或隐藏界面。
- 保存图片会按当前角度和缩放导出无控件的 2048 × 2048 PNG。物体离画面边缘太近时可先重置视角。
- R 旋转，Delete 删除，Esc 退出选择，Ctrl / ⌘ + Z 撤销，追加 Shift 重做。

## 开发与验证

React + TypeScript + Vite，使用 React Three Fiber 驱动 Three.js，Zustand 管理布局历史。模型与缩略图共用生成函数。布局碰撞按水平矩形包围盒判断，圆形家具边缘会保留少量空间。固定墙饰不参与编辑。

```sh
npm test
npm run build
```

安装 Chrome 并启动开发服务器后，在另一个终端运行 `npm run test:browser`，验证拖放、编辑、模板切换与 PNG 下载。详见[测试和预览图更新说明](CONTRIBUTING.md)。

项目自有代码和模型生成逻辑采用 [MIT 许可证](LICENSE)。第三方依赖保留各自的许可证。
