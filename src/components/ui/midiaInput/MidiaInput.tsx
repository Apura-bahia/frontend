import type { ComponentPropsWithoutRef } from "react";

type MidiaInputProps = ComponentPropsWithoutRef<"input">
const MidiaInput = ({...rest}: MidiaInputProps) => {
    return (
        <input {...rest}/>
    );
}

export default MidiaInput;