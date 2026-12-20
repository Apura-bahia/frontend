import type { ComponentPropsWithoutRef } from "react";
import ImgElement from "../../ui/imgElement/ImgElement";

type ProfileUserProps = ComponentPropsWithoutRef<"div">;

const ProfileUser = ({...rest}: ProfileUserProps) => {
    //pegar nome e sobrenome do usuário por context;
    //pegar imagem do usuário por contexto
    return (
        <div {...rest}>
           <ImgElement/>
           <span></span> 
        </div>
    );
}

export default ProfileUser;