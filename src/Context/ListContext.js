import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const ListContext = createContext();

export const ListProvider = ({ children }) => {
  const [listas, setListas] = useState([]);
  const [listaAtivaId, setListaAtivaId] = useState(null);

  useEffect(() => {
    carregarListas();
  }, []);

  const carregarListas = async () => {
    try {
      const listasSalvas = await AsyncStorage.getItem('@meu_todolist');
      if (listasSalvas) {
        let listasAnalisadas = JSON.parse(listasSalvas);
        listasAnalisadas = verificarResetDiario(listasAnalisadas);
        setListas(listasAnalisadas);
        if (listasAnalisadas.length > 0) setListaAtivaId(listasAnalisadas[0].id);
      } else {
        criarLista('Lista Principal');
      }
    } catch (e) {
      console.error("Erro ao carregar listas", e);
    }
  };

  const salvarListas = async (novasListas) => {
    setListas(novasListas);
    await AsyncStorage.setItem('@meu_todolist', JSON.stringify(novasListas));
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
      ultimaAtualizacao: new Date().toISOString().split('T')[0],
      tarefas: []
    };
    const novasListas = [...listas, novaLista];
    salvarListas(novasListas);
    setListaAtivaId(novaLista.id);
  };

  // NOVA FUNÇÃO: Apagar a lista
  const apagarLista = (id) => {
    const listasFiltradas = listas.filter(l => l.id !== id);
    salvarListas(listasFiltradas);
    
    // Se apagou todas as listas, cria uma padrão. Se não, foca na primeira.
    if (listasFiltradas.length > 0) {
      setListaAtivaId(listasFiltradas[0].id);
    } else {
      criarLista('Lista Principal');
    }
  };

  // NOVA FUNÇÃO: Salvar alterações nas tarefas de uma lista
  const atualizarTarefas = (idLista, novasTarefas) => {
    const atualizadas = listas.map(l => l.id === idLista ? { ...l, tarefas: novasTarefas } : l);
    salvarListas(atualizadas);
  };

  const verificarResetDiario = (listasAtuais) => {
    const hoje = new Date().toISOString().split('T')[0];
    return listasAtuais.map(lista => {
      if (lista.recorrente && lista.ultimaAtualizacao !== hoje) {
        return {
          ...lista,
          ultimaAtualizacao: hoje,
          tarefas: lista.tarefas.map(t => ({ ...t, concluida: false }))
        };
      }
      return lista;
    });
  };

  const alternarRecorrencia = (id) => {
    const atualizadas = listas.map(l => l.id === id ? { ...l, recorrente: !l.recorrente } : l);
    salvarListas(atualizadas);
  };

  return (
    <ListContext.Provider value={{ 
      listas, listaAtivaId, setListaAtivaId, 
      criarLista, apagarLista, alternarRecorrencia, atualizarTarefas 
    }}>
      {children}
    </ListContext.Provider>
  );
};