"use client";

interface ButtonProps {
    onClick?: () => void;
    type?: "default" | "secondary" | "disabled";
    children: React.ReactNode;
}

export default function Button({ onClick, type = "default", children }: ButtonProps) {
    let className = "";
    switch(type) {
        case "default": className = "bg-[var(--accent1)] hover:bg-[var(--accent2)] text-white cursor-pointer"; break;
        case "secondary": className = "bg-[var(--bg1)] hover:bg-[var(--bg2)] text-white cursor-pointer"; break;
        case "disabled": className = "bg-[var(--bg2)] text-[var(--bg1)] cursor-not-allowed"; break;
    }
    return (
        <button className={className + " flex flex-row items-center gap-2 text-center justify-center rounded-xl \
        p-4 font-semibold duration-150 transition-all ease-in-out"}
        onClick={type !== "disabled" ? onClick : undefined}
        disabled={type === "disabled"}>
            {children}
        </button> 
    );
}