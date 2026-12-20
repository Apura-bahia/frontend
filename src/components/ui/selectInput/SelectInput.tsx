import type { ComponentPropsWithoutRef } from "react"
import styles from "./SelectInput.module.css";

type SelectOption = {
    id: string | number;
    nome: string;
}

type SelectInputProps = {
    data: SelectOption[]
} & ComponentPropsWithoutRef<"select">
const SelectInput = ({data, ...rest}: SelectInputProps) => {
    return <select {...rest} className={styles.select__input}>
        {
            data.map(data => (
                <option value={data?.id}>{data?.nome}</option>
            ))
        }
    </select>
}

export default SelectInput;