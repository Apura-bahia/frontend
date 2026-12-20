import type { ComponentPropsWithoutRef } from "react"
import styles from "./CardForm.module.css";
import type React from "react"

type CardFormProps = {
    childrenImg?: React.ReactNode
    titleHeader: string,
    children: React.ReactNode | React.ReactNode[]
} & ComponentPropsWithoutRef<"div">

const CardForm = ({childrenImg, titleHeader, children, ...rest}: CardFormProps) => {
    return (
        <div {...rest} className={styles.card__form__div}>
            {childrenImg && childrenImg}
            <header className={styles.card__form__header}>            
                <h1 className={styles.card__form__header__title}>{titleHeader}</h1>
            </header>
            {children}
        </div>
    );
}

export default CardForm;