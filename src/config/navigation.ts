export interface NavigationItem {
    label: string;
    path: string;
    editorial: string; // era category
    showInHeader: boolean;
}

export const navigationItems: NavigationItem[] = [    
    { label: "SALVADOR", path: "/salvador", editorial: "Salvador", showInHeader: true },
    { label: "POLÍTICA", path: "/politica", editorial: "Política", showInHeader: true },
    { label: "MUNICÍPIOS", path: "/municipios", editorial: "Municípios", showInHeader: true },
    { label: "BASTIDORES", path: "/bastidores", editorial: "Bastidores", showInHeader: true },
    { label: "ENTRETENIMENTO", path: "/entretenimento", editorial: "Entretenimento", showInHeader: true },
    { label: "SERVIÇOS", path: "/servicos", editorial: "Serviços", showInHeader: true },
    { label: "ESPORTE", path: "/esporte", editorial: "Esporte", showInHeader: true },
    { label: "ECONOMIA", path: "/economia", editorial: "Economia", showInHeader: false }, 
];