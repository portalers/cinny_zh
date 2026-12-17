# 翻译文件约定(i18n Conventions)

本目录存放界面翻译,由 i18next 通过 `public/locales/{{lng}}.json` 动态加载。
`en.json` 是回退语言(fallback),**所有 key 必须同时存在于 `en.json` 和 `zh.json`**,结构完全一致。

## Key 命名规则

Key 按组件所在目录分层,目录段使用 PascalCase,叶子 key 使用 snake_case:

| 源码位置 | Key 前缀 |
|---|---|
| `src/app/components/<dir>/<File>.tsx` | `Dir.File.xxx` 或 `Dir.xxx`(目录内只有一个组件时) |
| `src/app/components/<File>.tsx`(根下单文件) | `File.xxx` |
| `src/app/features/settings/**` | `Settings.xxx` |
| `src/app/features/room-settings/**` | `RoomSettings.xxx` |
| `src/app/features/common-settings/**` | `CommonSettings.xxx` |
| `src/app/features/其他功能/**` | `FeatureXxx.xxx`(kebab-case 转 PascalCase,如 `message-search` → `FeatureMessageSearch`) |
| `src/app/pages/<path>/<File>.tsx` | 路径段 PascalCase,如 `Auth.Login.xxx` |

跨组件复用的通用词(取消/保存/关闭等)统一放在顶层 `Common` 段:

```tsx
const { t } = useTranslation();
<Button><Text size="B400">{t('Common.cancel')}</Text></Button>
```

## 插值与复数

- 变量使用双花括号:`"joined_count": "{{count}} members joined"` → `t('Room.People.joined_count', { count })`
- 复数使用 `_one` / `_other` 后缀(i18next 自动按语言规则选择;中文只有 `_other`)

## 术语表(homeserver → 主服务器 等)

| 英文 | 中文 |
|---|---|
| Homeserver | 主服务器 |
| Room | 房间 |
| Space | 空间 |
| Thread | 话题 |
| Direct Message | 私信 |
| Timeline | 时间线 |
| Reply | 回复 |
| Reaction | 回应 |
| Verify | 验证 |

## 不翻译的内容

- 品牌与技术名词:Cinny、Matrix、SSO、E2EE、Access Token 等
- 日志/`console.*` 输出、内部错误码
- 语言名称本身(English / 简体中文 保持原样,便于母语者识别)
