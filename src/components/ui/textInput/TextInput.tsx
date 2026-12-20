import type { ComponentPropsWithRef } from "react";
import styles from "./TextInput.module.css";

type TextInputProps = ComponentPropsWithRef<"input">;

const TextInput = ({ className, ref, ...rest }: TextInputProps) => {
    const classes = [styles.text__input, className].filter(Boolean).join(" ");

    return (
        <input
            {...rest}
            ref={ref}
            className={classes}
        />
    );
};

export default TextInput;
