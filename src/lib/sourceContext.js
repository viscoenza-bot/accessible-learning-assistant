import { createContext, useContext } from 'react';

// Lets any study item jump to the part of the notes it came from.
export const SourceContext = createContext({ showSource: () => {} });
export const useSource = () => useContext(SourceContext);
