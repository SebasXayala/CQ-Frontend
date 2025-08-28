import { cn } from "../../lib/utils";

export function Badge({ className = "", variant = "default", ...props }: React.HTMLAttributes<HTMLSpanElement> & { variant?: "default" | "secondary" }) {
    return (
        <span
            className={cn(
                "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
                variant === "secondary"
                    ? "bg-gray-200 text-gray-800"
                    : "bg-primary text-primary-foreground",
                className
            )}
            {...props}
        />
    );
}
