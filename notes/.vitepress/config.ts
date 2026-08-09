import { katex } from "@mdit/plugin-katex";
import { defineConfig } from "vitepress";

export default defineConfig({
    description: "notebook scaffold.",
    head: [["link", { href: "/icon/dt.ico", rel: "icon" }]],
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
});
