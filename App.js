import 'react-native-gesture-handler'; // DEVE SER A PRIMEIRA LINHA!
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { ListProvider } from './src/Context/ListContext';

import HomeScreen from './src/Screens/HomeScreen';
import CustomDrawer from './src/Components/CustomDrawer';

const Drawer = createDrawerNavigator();

export default function App() {
  return (
    <ListProvider>
      <NavigationContainer>
        <Drawer.Navigator 
          drawerContent={(props) => <CustomDrawer {...props} />}
          screenOptions={{ 
            headerShown: false, // Esconde o cabeçalho padrão
            drawerType: 'front', // Desliza por cima da tela
          }}
        >
          <Drawer.Screen name="Home" component={HomeScreen} />
        </Drawer.Navigator>
      </NavigationContainer>
    </ListProvider>
  );
}