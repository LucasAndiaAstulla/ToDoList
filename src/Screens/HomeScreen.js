import React, { useState, useContext } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Platform,
  Alert,
  KeyboardAvoidingView,
} from "react-native";
import { Feather, FontAwesome5 } from "@expo/vector-icons";
import { ListContext } from "../Context/ListContext";
import { useSafeAreaInsets } from "react-native-safe-area-context"; // <-- NOVA IMPORTAÇÃO AQUI

export default function HomeScreen({ navigation }) {
  const { listas, listaAtivaId, atualizarTarefas, apagarLista } =
    useContext(ListContext);
  const [novaTarefa, setNovaTarefa] = useState("");

  // Essa função descobre o tamanho exato da barra de status em cima e dos botões do sistema embaixo
  const insets = useSafeAreaInsets();

  const listaAtiva = listas.find((l) => l.id === listaAtivaId);
  const tarefas = listaAtiva ? listaAtiva.tarefas : [];

  const adicionarTarefa = () => {
    if (novaTarefa.trim() === "") return;
    const nova = {
      id: Date.now().toString(),
      texto: novaTarefa,
      concluida: false,
    };
    atualizarTarefas(listaAtivaId, [...tarefas, nova]);
    setNovaTarefa("");
  };

  const alternarConcluida = (id) => {
    const tarefasAtualizadas = tarefas.map((t) =>
      t.id === id ? { ...t, concluida: !t.concluida } : t,
    );
    atualizarTarefas(listaAtivaId, tarefasAtualizadas);
  };

  const deletarTarefa = (id) => {
    const tarefasAtualizadas = tarefas.filter((t) => t.id !== id);
    atualizarTarefas(listaAtivaId, tarefasAtualizadas);
  };

  const confirmarDeletarLista = () => {
    if (Platform.OS === "web") {
      const confirmou = window.confirm(
        "Você gostaria mesmo de deletar esta lista?",
      );
      if (confirmou) apagarLista(listaAtivaId);
    } else {
      Alert.alert("Deletar Lista", "Você gostaria mesmo de deletar a lista?", [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Deletar",
          style: "destructive",
          onPress: () => apagarLista(listaAtivaId),
        },
      ]);
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.itemContainer}>
      <TouchableOpacity
        onPress={() => alternarConcluida(item.id)}
        style={styles.checkboxContainer}
      >
        <Feather
          name={item.concluida ? "check-square" : "square"}
          size={24}
          color="black"
        />
      </TouchableOpacity>
      <Text style={[styles.itemTexto, item.concluida && styles.textoRiscado]}>
        {item.texto}
      </Text>
      <TouchableOpacity onPress={() => deletarTarefa(item.id)}>
        <Feather name="trash-2" size={24} color="#ff4d4d" />
      </TouchableOpacity>
    </View>
  );

  if (!listaAtiva) return null;

  return (
    // Substituímos o SafeAreaView antigo pelo KeyboardAvoidingView como "Pai" de tudo
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: insets.top }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      // ESTA É A LINHA MÁGICA: Só vai tentar empurrar a tela se for iPhone!
      enabled={Platform.OS === "ios"}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.openDrawer()}>
          <Feather name="menu" size={32} color="white" />
        </TouchableOpacity>

        <View style={styles.headerDireita}>
          <Text style={styles.tituloLista}>{listaAtiva.titulo}</Text>
          <TouchableOpacity
            onPress={confirmarDeletarLista}
            style={styles.botaoApagarLista}
          >
            <Text style={styles.textoApagarLista}>Apagar lista</Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={tarefas}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        style={styles.lista}
        // Uma margem no final só para o último item da lista não colar muito no input
        contentContainerStyle={{ paddingBottom: 20 }}
      />

      {/* A área do input agora respeita a margem inferior do celular automaticamente! */}
      <View
        style={[
          styles.inputContainer,
          { paddingBottom: Math.max(insets.bottom, 20) },
        ]}
      >
        <TextInput
          style={styles.input}
          placeholder="Adicionar tarefa..."
          placeholderTextColor="#999"
          value={novaTarefa}
          onChangeText={setNovaTarefa}
          onSubmitEditing={adicionarTarefa}
        />
        <TouchableOpacity style={styles.botaoAdd} onPress={adicionarTarefa}>
          <FontAwesome5
            name="plus-circle"
            size={45}
            color="white"
            style={styles.iconeAdd}
          />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 15,
  },
  headerDireita: { alignItems: "flex-end" },
  tituloLista: { color: "white", fontSize: 18, fontWeight: "bold" },
  botaoApagarLista: { marginTop: 4 },
  textoApagarLista: {
    color: "#ff4d4d",
    fontSize: 12,
    textDecorationLine: "underline",
  },
  lista: {
    flex: 1, // Isso garante que a lista empurre o input para baixo
    paddingHorizontal: 20,
  },
  itemContainer: {
    flexDirection: "row",
    backgroundColor: "white",
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    alignItems: "center",
  },
  checkboxContainer: { marginRight: 10 },
  itemTexto: { flex: 1, fontSize: 16, color: "#000" },
  textoRiscado: { textDecorationLine: "line-through", color: "#888" },

  // Removemos o position absolute e adicionamos flex no container natural
  inputContainer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingTop: 10,
    backgroundColor: "#121212", // Mesma cor do fundo para mesclar
    alignItems: "center",
  },
  input: {
    flex: 1,
    height: 50,
    backgroundColor: "white",
    borderRadius: 25,
    paddingHorizontal: 20,
    fontSize: 16,
    marginRight: 10,
  },
  botaoAdd: { justifyContent: "center", alignItems: "center" },
  iconeAdd: { backgroundColor: "black", borderRadius: 25, overflow: "hidden" },
});
