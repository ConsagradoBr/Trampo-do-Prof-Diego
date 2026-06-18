export interface IMesa {
  id: number;
  qtd_cadeiras: number;
  status: boolean;
  status_mesa: string;
}

export interface ICreateMesaInput {
  qtd_cadeiras: number;
  status?: boolean;
  status_mesa?: string;
}

export interface IUpdateMesaInput {
  id: number;
  qtd_cadeiras?: number;
  status?: boolean;
  status_mesa?: string;
}

export interface IMesaOutput extends IMesa {}
