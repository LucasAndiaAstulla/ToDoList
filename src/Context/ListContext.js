import React, { createContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppState } from "react-native";

export const ListContext = createContext();

export const ListProvider = ({ children }) => {
  const [listas, setListas] = useState([]);
  const [listaAtivaId, setListaAtivaId] = useState(null);

  // Pega a data atual já corrigida para o fuso horário local
  const obterDataDeHoje = () => {
    const data = new Date();
    return `${data.getDate()}/${data.getMonth() + 1}/${data.getFullYear()}`;
  };

  useEffect(() => {
    carregarListas();

    // Isso faz o app conferir a data toda vez que você volta pro app (minimizado -> aberto)
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (nextAppState === "active") {
        verificarETrocarData();
      }
    });

    return () => subscription.remove();
  }, []);

  const carregarListas = async () => {
    try {
      const listasSalvas = await AsyncStorage.getItem("@meu_todolist");
      if (listasSalvas) {
        let listasAtuais = JSON.parse(listasSalvas);
        setListas(listasAtuais);
        if (listasAtuais.length > 0) setListaAtivaId(listasAtuais[0].id);

        // Verifica o reset logo após carregar
        verificarETrocarData(listasAtuais);
      } else {
        criarLista("Lista Principal");
      }
    } catch (e) {
      console.error("Erro ao carregar", e);
    }
  };

  const salvarListas = async (novasListas) => {
    setListas(novasListas);
    await AsyncStorage.setItem("@meu_todolist", JSON.stringify(novasListas));
  };

  // A função oficial e corrigida do Reset Diário
  const verificarETrocarData = async (listasParaChecar = listas) => {
    if (listasParaChecar.length === 0) return;

    const hoje = obterDataDeHoje();
    let precisaSalvar = false;

    const listasAtualizadas = listasParaChecar.map((lista) => {
      // Se a lista está ativada e a data de hoje for diferente da última vez que abriu
      if (lista.recorrente && lista.ultimaAtualizacao !== hoje) {
        precisaSalvar = true;
        return {
          ...lista,
          ultimaAtualizacao: hoje,
          tarefas: lista.tarefas.map((t) => ({ ...t, concluida: false })), // Desmarca tudo
        };
      }
      return lista;
    });

    // Só salva no banco de dados se realmente virou o dia para alguma lista
    if (precisaSalvar) {
      salvarListas(listasAtualizadas);
    }
  };

  const criarLista = (nome) => {
    if (listas.length >= 7) {
      alert("Você atingiu o limite máximo de 7 listas.");
      return;
    }
    const novaLista = {
      id: Date.now().toString(),
      titulo: nome || `Nova Lista ${listas.length + 1}`,
      recorrente: false,
      ultimaAtualizacao: obterDataDeHoje(), // Salva usando a função nova
      tarefas: [],
    };
    const novasListas = [...listas, novaLista];
    salvarListas(novasListas);
    setListaAtivaId(novaLista.id);
  };

  const apagarLista = (id) => {
    const listasFiltradas = listas.filter((l) => l.id !== id);
    salvarListas(listasFiltradas);
    if (listasFiltradas.length > 0) {
      setListaAtivaId(listasFiltradas[0].id);
    } else {
      criarLista("Lista Principal");
    }
  };

  const atualizarTarefas = (idLista, novasTarefas) => {
    const atualizadas = listas.map((l) =>
      l.id === idLista ? { ...l, tarefas: novasTarefas } : l,
    );
    salvarListas(atualizadas);
  };

  const alternarRecorrencia = (id) => {
    const atualizadas = listas.map((l) =>
      l.id === id ? { ...l, recorrente: !l.recorrente } : l,
    );
    salvarListas(atualizadas);
  };

  return (
    <ListContext.Provider
      value={{
        listas,
        listaAtivaId,
        setListaAtivaId,
        criarLista,
        apagarLista,
        alternarRecorrencia,
        atualizarTarefas,
      }}
    >
      {children}
    </ListContext.Provider>
  );
};
