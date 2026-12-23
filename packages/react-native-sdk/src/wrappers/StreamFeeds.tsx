import type { PropsWithChildren } from 'react';
import { useEffect } from 'react';
import { StreamFeeds as StreamFeedsWrapper } from '@stream-io/feeds-client/react-bindings';
import type { StreamFeedsContextProps } from '@stream-io/feeds-client/react-bindings';
import NetInfo from '@react-native-community/netinfo';
import { AppState } from 'react-native';

export const StreamFeeds = ({
  client,
  children,
}: PropsWithChildren<StreamFeedsContextProps>) => {
  useEffect(() => {
    let prevIsOnline = true;
    return NetInfo.addEventListener((state) => {
      const { isConnected, isInternetReachable } = state;
      const isOnline = isConnected === true && isInternetReachable !== false;
      if (isOnline === prevIsOnline) {
        return;
      }
      prevIsOnline = isOnline;
      const type = isOnline ? 'online' : 'offline';
      client.updateNetworkConnectionStatus({ type });
    });
  }, [client]);

  // Lets the WebSocket reconnect as soon as the network or the app is back. Internet reachability
  // is left out, as its check can fail on networks that work.
  useEffect(() => {
    const { network } = client;
    network.setStatusReporter((report) =>
      NetInfo.addEventListener(({ isConnected }) => {
        if (isConnected !== null) report(isConnected);
      }),
    );
    network.setForegroundReporter((onForeground) => {
      const subscription = AppState.addEventListener('change', (state) => {
        if (state === 'active') onForeground();
      });
      return () => subscription.remove();
    });
    return () => {
      network.setStatusReporter(undefined);
      network.setForegroundReporter(undefined);
    };
  }, [client]);

  return <StreamFeedsWrapper client={client}>{children}</StreamFeedsWrapper>;
};
