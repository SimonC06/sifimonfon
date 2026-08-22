import { Text } from 'react-native';

/** Titre de page — cohérent sur tous les écrans (marge + tracking resserré). */
export function PageTitle({ children }: { children: string }) {
  return (
    <Text className="font-bold text-h1 tracking-[-0.7px] text-text dark:text-text-dark mt-2 mb-3">
      {children}
    </Text>
  );
}
