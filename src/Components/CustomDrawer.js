import React, { useContext, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Switch,
  StyleSheet,
  Modal,
  TextInput,
} from "react-native";
import { DrawerContentScrollView } from "@react-navigation/drawer";
import { ListContext } from "../Context/ListContext";
import { Feather } from "@expo/vector-icons";

export default function CustomDrawer(props) {
  const {
    listas,
    listaAtivaId,
    setListaAtivaId,
    criarLista,
    alternarRecorrencia,
  } = useContext(ListContext);

  const [modalVisivel, setModalVisivel] = useState(false);
  const [nomeNovaLista, setNomeNovaLista] = useState("");

  const handleCriarLista = () => {
    if (nomeNovaLista.trim() !== "") {
      criarLista(nomeNovaLista);
    }
    setModalVisivel(false);
    setNomeNovaLista("");
  };

  return (
    <View style={{ flex: 1 }}>
      <DrawerContentScrollView {...props} style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => props.navigation.closeDrawer()}>
            <Feather name="menu" size={32} color="black" />
          </TouchableOpacity>
          {/* Coluna fixa para o relógio */}
          <View style={styles.toggleColumn}>
            <Feather name="clock" size={20} color="black" />
          </View>
        </View>

        <View style={styles.listContainer}>
          {listas.map((lista) => (
            <View key={lista.id} style={styles.listItem}>
              <TouchableOpacity
                style={styles.listButton}
                onPress={() => {
                  setListaAtivaId(lista.id);
                  props.navigation.closeDrawer();
                }}
              >
                <Text
                  style={[
                    styles.listText,
                    listaAtivaId === lista.id && styles.activeText,
                  ]}
                >
                  {lista.titulo}
                </Text>
              </TouchableOpacity>

              {/* Coluna fixa para o Toggle */}
              <View style={styles.toggleColumn}>
                <Switch
                  value={lista.recorrente}
                  onValueChange={() => alternarRecorrencia(lista.id)}
                  trackColor={{ false: "#ccc", true: "#000" }}
                  thumbColor={"#fff"}
                />
              </View>
            </View>
          ))}
        </View>

        {listas.length < 7 && (
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setModalVisivel(true)}
          >
            <Feather name="plus-circle" size={24} color="#888" />
          </TouchableOpacity>
        )}
      </DrawerContentScrollView>

      <Modal visible={modalVisivel} transparent animationType="fade">
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitulo}>Nova Lista</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Digite o nome..."
              value={nomeNovaLista}
              onChangeText={setNomeNovaLista}
              autoFocus={true}
            />
            <View style={styles.modalBotoes}>
              <TouchableOpacity onPress={() => setModalVisivel(false)}>
                <Text style={styles.modalBotaoCancelar}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleCriarLista}>
                <Text style={styles.modalBotaoCriar}>Criar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f0f0f0" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  listContainer: { paddingHorizontal: 20 },
  listItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  listButton: { flex: 1 },
  listText: { fontSize: 16, fontWeight: "bold", color: "#333" },
  activeText: { color: "#000", textDecorationLine: "underline" },
  toggleColumn: { width: 50, alignItems: "center" }, // Esta é a mágica do alinhamento!
  addButton: { alignItems: "center", marginTop: 20 },
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 20,
  },
  modalContainer: { backgroundColor: "white", padding: 20, borderRadius: 12 },
  modalTitulo: { fontSize: 18, fontWeight: "bold", marginBottom: 15 },
  modalInput: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    marginBottom: 20,
  },
  modalBotoes: { flexDirection: "row", justifyContent: "flex-end", gap: 20 },
  modalBotaoCancelar: { color: "#888", fontSize: 16, fontWeight: "bold" },
  modalBotaoCriar: { color: "#007bff", fontSize: 16, fontWeight: "bold" },
});
