import {
    WalletMobileSDKEVMProvider,
    configure,
} from "@coinbase/wallet-mobile-sdk";
import * as Linking from 'expo-linking';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from "react";
import { Button, StyleSheet, Text, View } from 'react-native';

const callbackURL = Linking.createURL('');
console.log(`FELIX - Generated callbackURL: ${callbackURL}`);
console.log(`FELIX - Parsing callbackURL:`, new URL(callbackURL));

configure({
    callbackURL: new URL(callbackURL),
    hostURL: new URL("https://wallet.coinbase.com/wsegue"),
    hostPackageName: "org.toshi",
  });

console.log(`FELIX - Coinbase SDK configured with callbackURL: ${callbackURL}`);

export default function MWP() {
  const [address, setAddress] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [provider, setProvider] = useState<WalletMobileSDKEVMProvider | null>(null);

  useEffect(() => {
    console.log(`FELIX - MWP Component mounted in development build`);
    
    // Check if app was opened with a URL initially
    const checkInitialURL = async () => {
      try {
        const initialUrl = await Linking.getInitialURL();
        if (initialUrl) {
          console.log(`FELIX - DEV BUILD - Initial URL: ${initialUrl}`);
        }
      } catch (error) {
        console.log(`FELIX - DEV BUILD - Error getting initial URL: ${error}`);
      }
    };

    checkInitialURL();

    // Listen for incoming URLs while app is running
    const subscription = Linking.addEventListener('url', (event) => {
      console.log(`FELIX - 🚀 DEV BUILD - URL EVENT RECEIVED!`);
      console.log(`FELIX - 🚀 DEV BUILD - URL: ${event.url}`);
      
      // This should now be mwptest:// instead of exp+...
      if (event.url.startsWith('mwptest://')) {
        console.log(`FELIX - ✅ Received correct scheme: mwptest://`);
      } else {
        console.log(`FELIX - ⚠️ Unexpected scheme: ${event.url.split('://')[0]}://`);
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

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
      setMessage(null);
      setError(null);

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
      <Button title="Sign Message" onPress={() => signMessage(createLongMessage(8000))} />
      <Text>{`message: ${message}`}</Text>
      <Text>{`error: ${error?.toString().slice(0, 1000)}`}</Text>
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

function createLongMessage(lines: number) {
  return Array.from({ length: lines }, (_, i) => `Line ${i + 1}`).join('\n');
}

