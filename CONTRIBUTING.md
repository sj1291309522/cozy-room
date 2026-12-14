# 参与 Cozy Room · Contributing

中英文反馈都欢迎。欢迎先[搜索已有问题](https://github.com/sj1291309522/cozy-room/issues)，再报告异常或提出改进。

1. 按 [README](README.md) 安装依赖。提交代码时，从自己的 Fork 新建分支，一次解决一个问题。
2. 修改摆放规则时，在 `tests/layout.mjs` 添加能复现问题的用例。例如，把书放在桌沿，连续旋转桌子四次，验证书的位置、朝向和高度都能恢复。
3. 运行 `npm test` 和 `npm run build`。界面改动请按下方说明测试浏览器，并在 PR 里写明验证设备和结果。

## English

Issues and pull requests are welcome in English or Chinese. [Search existing reports](https://github.com/sj1291309522/cozy-room/issues) before opening a new one.

1. Follow the [setup guide](README.en.md), fork the project and create a branch for one change.
2. For placement fixes, add a regression case in `tests/layout.mjs`. For example, put a book near a desk edge, rotate the desk four times and check the book's position, orientation and height.
3. Run the checks below. For UI changes, include the device, browser and results in your pull request.

## 验证 / Checks

```sh
npm test
npm run build
```

浏览器测试需要本机 Chrome。先在一个终端启动服务，再在另一个终端运行测试。
For browser checks, install Chrome and start the server in one terminal. Run the test in another.

```sh
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
# 另一个终端 / Second terminal
npm run test:browser
```

仅在需要替换 README 预览图时运行以下命令。 / Only run this to replace the README screenshots.

```sh
npm run test:browser -- --update-previews
```
