import type { ComponentPropsWithoutRef } from "react";
import styles from "./ContainerInput.module.css";

type ContainerInputProps = ComponentPropsWithoutRef<"div">;

const ContainerInput = ({ children, className, ...rest }: ContainerInputProps) => {
    const classes = [styles.container__vertical, className]
        .filter(Boolean)
        .join(" ");

    return (
        <div {...rest} className={classes}>
            {children}
        </div>
    );
}

export default ContainerInput;