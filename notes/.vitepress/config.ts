import { katex } from "@mdit/plugin-katex";
import { defineConfig } from "vitepress";
import { parseCache } from "vue/compiler-sfc";

const base = process.env.GITHUB_ACTIONS ? "/donetown/" : "/";

export default defineConfig({
    base,
    description: "notebook scaffold.",
    head: [["link", { href: `${base}icon/dt.ico`, rel: "icon" }]],
    markdown: { config: (md) => void md.use(katex) },
    themeConfig: {
        logo: "/icon/dt.png",
        notFound: {
            linkLabel: "Home",
            linkText: "Home",
            quote: "Living is keeping the absurd alive.",
            title: "NOTHINGNESS",
        },
        sidebar: [
            {
                items: [
                    { link: "/showcases/code", text: "Code" },
                    { link: "/showcases/math", text: "Math" },
                ],
                text: "Showcases",
            },
        ],
        socialLinks: [{ icon: "github", link: "https://github.com/onedonedone/donetown" }],
    },
    title: "donetown",
    vite: { plugins: [{ handleHotUpdate: () => void parseCache.clear(), name: "clear-cache" }] },
});
