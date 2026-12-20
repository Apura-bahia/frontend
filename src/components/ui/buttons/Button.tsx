import type { ComponentPropsWithoutRef } from "react";
import styles from "./Button.module.css";

type ButtonVariant = "primary" | "secondary" | "confirm" | "cancel";
type ButtonSize = "small" | "medium" | "large";

type ButtonProps = {
    description: string;
    variant?: ButtonVariant;
    size?: ButtonSize;
} & ComponentPropsWithoutRef<"button">;

const variantClasses: Record<ButtonVariant, string> = {
    primary: styles.button__primary,
    secondary: styles.button__secondary,
    confirm: styles.button__confirm,
    cancel: styles.button__cancel,
};

const sizeClasses: Record<ButtonSize, string> = {
    small: styles.button__small,
    medium: styles.button__medium,
    large: styles.button__large,
};

const Button = ({
    description,
    variant = "primary",
    size = "medium",
    className,
    type = "button",
    ...rest
}: ButtonProps) => {
    const classes = [
        styles.button,
        variantClasses[variant],
        sizeClasses[size],
        className,
    ].filter(Boolean).join(" ");

    return (
        <button {...rest} className={classes} type={type}>
            {description}
        </button>
    );
}

export default Button;

