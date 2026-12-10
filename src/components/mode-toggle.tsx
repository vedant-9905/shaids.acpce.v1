"use client"

import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@/components/ui/button"

export function ModeToggle() {
    const { theme, setTheme } = useTheme()

    return (
        <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            className="relative rounded-full w-10 h-10 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 border border-black/10 dark:border-white/10 overflow-hidden"
            aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
        >
            <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 blur-0 opacity-100 transition-all duration-300 ease-out dark:-rotate-90 dark:scale-50 dark:blur-[3px] dark:opacity-0 text-amber-500" aria-hidden="true" />
            <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-50 blur-[3px] opacity-0 transition-all duration-300 ease-out dark:rotate-0 dark:scale-100 dark:blur-0 dark:opacity-100 text-primary" aria-hidden="true" />
            <span className="sr-only">Toggle theme</span>
        </Button>
    )
}
