import type { ComponentPropsWithoutRef } from "react";

type ModalProps = {
    errorMsg: string
} & ComponentPropsWithoutRef<"div">
const Modal = ({errorMsg, ...rest}: ModalProps) => {
    return (<div {...rest}>{errorMsg}</div>);
}

export default Modal;