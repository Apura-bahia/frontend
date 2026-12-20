import type { ComponentPropsWithoutRef, ReactNode } from "react"
import styles from "./Form.module.css";

type FormProps = {
    children: ReactNode
} & ComponentPropsWithoutRef<"form">

const Form = ({children, ...rest}: FormProps) => {
    return (
        <form {...rest} className={styles.form__layout}>
            {children}
        </form>
    );
}

export default Form;