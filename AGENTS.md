# 官网 SDK 使用约定

遵守共同工作区 AGENTS.md。共享文档只读同级 docs 本地副本，先读 ../docs/README.md 和本仓 README.md。官网通过 `@myaiworld/assets/gateway` 与 `@myaiworld/assets/branding` 获取素材，渲染和交互由官网负责。

## npm 自动发布

按 [OPS-0020](../docs/development/devops/README.md#ops-0020) 执行。上游通过受保护标签（`assets-sdk-vX.Y.Z`）触发 GitHub Actions 的 `publish.yml`，使用 npm Trusted Publishing（OIDC）。普通推送、PR 和只读演练不会发包。本仓只消费正式包。

升级前确认对应版本的 `verify` 已通过，核对 npm 精确版本、SHA-512 和独立安装。回读未通过时保留旧锁，禁止改用本地归档或兄弟仓源码。更新 `package.json` 和 `package-lock.json`，按公开接口变化适配，运行 `npm ci --ignore-scripts` 和 `npm run check`。运行 `npm run test:browser` 复验官网。推送 main 会触发 Pages 部署，须先确认推送和部署授权。
