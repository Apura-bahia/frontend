import type { ComponentPropsWithoutRef } from "react"

type AsideManagerProps = {
    children: React.ReactNode | React.ReactNode[]
} & ComponentPropsWithoutRef<"aside">;
const AsideManager = ({children, ...rest}: AsideManagerProps) => {
    return (
        <aside {...rest}>
            {children}
        </aside>
    );
}

export default AsideManager;