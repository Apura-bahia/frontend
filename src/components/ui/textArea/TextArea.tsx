import type { ComponentPropsWithoutRef } from "react";
import styles from "./TextArea.module.css";
type TextAreaProps = ComponentPropsWithoutRef<"textarea">;
const TextArea = ({...rest}: TextAreaProps) => {
    return (
        <textarea {...rest} className={styles.text__area}/>
    )
}

export default TextArea;