import type { ComponentPropsWithoutRef } from "react";


type LabelProps = {
    description: string
} & ComponentPropsWithoutRef<"label">;

const Label = ({description, ...rest}: LabelProps) => {
    return (
        <label {...rest}>{description}</label>
    );
}

export default Label;