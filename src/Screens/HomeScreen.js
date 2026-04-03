import React, { useState, useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, SafeAreaView, Platform, StatusBar, Alert } from 'react-native';
import { Feather, FontAwesome5 } from '@expo/vector-icons';
import { ListContext } from '../Context/ListContext';

export default function HomeScreen({ navigation }) {
  const { listas, listaAtivaId, atualizarTarefas, apagarLista } = useContext(ListContext);
  const [novaTarefa, setNovaTarefa] = useState('');

  // Identifica qual lista estamos visualizando agora
  const listaAtiva = listas.find(l => l.id === listaAtivaId);
  const tarefas = listaAtiva ? listaAtiva.tarefas : [];

  const adicionarTarefa = () => {
    if (novaTarefa.trim() === '') return;
    const nova = { id: Date.now().toString(), texto: novaTarefa, concluida: false };
    atualizarTarefas(listaAtivaId, [...tarefas, nova]);
    setNovaTarefa('');
  };

  const alternarConcluida = (id) => {
    const tarefasAtualizadas = tarefas.map(t => t.id === id ? { ...t, concluida: !t.concluida } : t);
    atualizarTarefas(listaAtivaId, tarefasAtualizadas);
  };

  const deletarTarefa = (id) => {
    const tarefasAtualizadas = tarefas.filter(t => t.id !== id);
    atualizarTarefas(listaAtivaId, tarefasAtualizadas);
  };

  // O alerta nativo perguntando se quer deletar a lista
  const confirmarDeletarLista = () => {
    // Nota: O `window.confirm` funciona na web, o `Alert` funciona no celular.
    if (Platform.OS === 'web') {
      const confirmou = window.confirm("Você gostaria mesmo de deletar esta lista?");
      if (confirmou) apagarLista(listaAtivaId);
    } else {
      Alert.alert(
        "Deletar Lista",
        "Você gostaria mesmo de deletar a lista?",
        [
          { text: "Cancelar", style: "cancel" },
          { text: "Deletar", style: "destructive", onPress: () => apagarLista(listaAtivaId) }
        ]
      );
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.itemContainer}>
      <TouchableOpacity onPress={() => alternarConcluida(item.id)} style={styles.checkboxContainer}>
        <Feather name={item.concluida ? "check-square" : "square"} size={24} color="black" />
      </TouchableOpacity>
      <Text style={[styles.itemTexto, item.concluida && styles.textoRiscado]}>{item.texto}</Text>
      <TouchableOpacity onPress={() => deletarTarefa(item.id)}>
        <Feather name="trash-2" size={24} color="#ff4d4d" />
      </TouchableOpacity>
    </View>
  );

  // Se por acaso as listas não carregaram ainda
  if (!listaAtiva) return null;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.openDrawer()}>
          <Feather name="menu" size={32} color="white" />
        </TouchableOpacity>
        
        {/* Título da lista e Botão de apagar */}
        <View style={styles.headerDireita}>
          <Text style={styles.tituloLista}>{listaAtiva.titulo}</Text>
          <TouchableOpacity onPress={confirmarDeletarLista} style={styles.botaoApagarLista}>
            <Text style={styles.textoApagarLista}>Apagar lista</Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={tarefas}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        style={styles.lista}
        contentContainerStyle={{ paddingBottom: 100 }}
      />

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Adicionar tarefa..."
          placeholderTextColor="#999"
          value={novaTarefa}
          onChangeText={setNovaTarefa}
          onSubmitEditing={adicionarTarefa} // Permite adicionar apertando Enter no teclado
        />
        <TouchableOpacity style={styles.botaoAdd} onPress={adicionarTarefa}>
          <FontAwesome5 name="plus-circle" size={45} color="white" style={styles.iconeAdd} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 20, paddingBottom: 15 },
  headerDireita: { alignItems: 'flex-end' },
  tituloLista: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  botaoApagarLista: { marginTop: 4 },
  textoApagarLista: { color: '#ff4d4d', fontSize: 12, textDecorationLine: 'underline' },
  lista: { paddingHorizontal: 20 },
  itemContainer: { flexDirection: 'row', backgroundColor: 'white', padding: 15, borderRadius: 12, marginBottom: 15, alignItems: 'center' },
  checkboxContainer: { marginRight: 10 },
  itemTexto: { flex: 1, fontSize: 16, color: '#000' },
  textoRiscado: { textDecorationLine: 'line-through', color: '#888' },
  inputContainer: { flexDirection: 'row', position: 'absolute', bottom: 20, left: 20, right: 20, alignItems: 'center' },
  input: { flex: 1, height: 50, backgroundColor: 'white', borderRadius: 25, paddingHorizontal: 20, fontSize: 16, marginRight: 10 },
  botaoAdd: { justifyContent: 'center', alignItems: 'center' },
  iconeAdd: { backgroundColor: 'black', borderRadius: 25, overflow: 'hidden' }
});