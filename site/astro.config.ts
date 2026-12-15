import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import starlight from '@astrojs/starlight';
import repositoryMarkdown from './src/lib/docs-paths.mjs';
import { starlightSidebar } from './src/lib/navigation.mjs';

export default defineConfig({
  trailingSlash: 'always',
  redirects: {
    '/labs/mac-terminal/': '/labs/mac-shortcuts/',
    '/ai-from-scaling/00-minimal-mcp/': '/mcp-projects/',
  },
  markdown: { processor: unified({ remarkPlugins: [repositoryMarkdown] }) },
  vite: { server: { fs: { allow: ['..'] } } },
  integrations: [
    {
      name: 'yuuki-navigation',
      hooks: {
        'astro:config:setup': ({ addWatchFile }) => {
          // 分组在配置加载时生成，变更后要与页面中的标签一起刷新。
          addWatchFile(new URL('./src/lib/navigation.mjs', import.meta.url));
        },
      },
    },
    starlight({
      title: 'Yuuki 学习手记',
      routeMiddleware: './src/route-middleware.ts',
      credits: false,
      disable404Route: true,
      description: '从字符预测到工具调用，用离线实验学习模型、Agent、MCP 与应用通信。',
      locales: { root: { label: '简体中文', lang: 'zh-CN' } },
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/yuukiLike/yuuki-box' }],
      customCss: ['./src/styles/custom.css'],
      components: {
        Header: './src/components/ContentHeader.astro',
        ThemeProvider: './src/components/ReadingSkinProvider.astro',
        ThemeSelect: './src/components/ReadingSkinSelect.astro',
        PageTitle: './src/components/PageTitle.astro',
        Footer: './src/components/ReadingFooter.astro',
        TwoColumnContent: './src/components/ReadingFrame.astro',
        PageSidebar: '@astrojs/starlight/components/TableOfContents.astro',
      },
      markdown: { processedDirs: ['../docs'] },
      expressiveCode: { themes: ['github-dark', 'github-light'], styleOverrides: { borderRadius: '0.6rem' } },
      sidebar: starlightSidebar(),
    }),
  ],
});
