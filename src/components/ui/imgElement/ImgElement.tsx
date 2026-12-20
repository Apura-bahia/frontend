import type { ComponentPropsWithoutRef } from "react";

const ImgElement = ({...rest}: ComponentPropsWithoutRef<"img">) => {
    return <img {...rest}/>
}

export default ImgElement;