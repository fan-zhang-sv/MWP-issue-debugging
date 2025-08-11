import {
    WalletMobileSDKEVMProvider,
    configure,
} from "@coinbase/wallet-mobile-sdk";
import * as Linking from 'expo-linking';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from "react";
import { Button, StyleSheet, Text, View } from 'react-native';

configure({
    callbackURL: new URL(Linking.createURL('')),
    hostURL: new URL("https://wallet.coinbase.com/wsegue"),
    hostPackageName: "org.toshi",
  });

console.log(`FELIX - callbackURL: ${Linking.createURL('')}`);

export default function MWP() {
  const [address, setAddress] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [provider, setProvider] = useState<WalletMobileSDKEVMProvider | null>(null);

  const connectWallet = useCallback(async () => {
    try {
      const provider = new WalletMobileSDKEVMProvider();

      const accounts = (await provider.request({
      method: "eth_requestAccounts",
    })) as string[];
      setAddress(accounts[0]);
      setProvider(provider);
    } catch (err) {
      console.log(`FELIX - connectWallet error: ${err}`);
      throw err;
    }
  }, []);

  const signMessage = useCallback(
    async (message: string) => {
      if (!provider || !address) throw new Error("Wallet not connected");

      try {
        const hash = await provider.request({
            method: "personal_sign",
            params: [message, address],
        }) as string;
        setMessage(hash);

      } catch (err) {
        console.log({ err });
        setError(err as string);
        throw err;
      }

    },
    [provider, address],
  );

  return (
    <View style={styles.container}>
      <Button title="Connect Wallet" onPress={connectWallet} />
      <Text>{`address: ${address}`}</Text>
      <Button title="Sign Message" onPress={() => signMessage("Hello, world!")} />
      <Text>{`message: ${message}`}</Text>
      <Text>{`error: ${error}`}</Text>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});