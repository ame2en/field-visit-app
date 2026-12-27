import { useState } from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';

type Props = TextInputProps & {
  label: string;
  error?: string;
};

export function OutlinedInput({ label, error, multiline, ...inputProps }: Props) {
  const [focused, setFocused] = useState(false);
  const active = focused || Boolean(inputProps.value);

  return (
    <View>
      <View style={[styles.frame, focused && styles.frameFocused, error && styles.frameError]}>
        {active && <Text style={[styles.label, focused && styles.labelFocused]}>{label}</Text>}
        <TextInput
          {...inputProps}
          multiline={multiline}
          placeholder={active ? undefined : label}
          placeholderTextColor="#748093"
          onFocus={(event) => {
            setFocused(true);
            inputProps.onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            inputProps.onBlur?.(event);
          }}
          style={[styles.input, multiline && styles.multiline]}
          accessibilityLabel={label}
        />
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    minHeight: 58,
    borderWidth: 1.5,
    borderColor: '#AAB4C2',
    borderRadius: 8,
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  frameFocused: { borderColor: '#2673C9' },
  frameError: { borderColor: '#C34242' },
  label: {
    position: 'absolute',
    top: -10,
    left: 12,
    paddingHorizontal: 5,
    backgroundColor: '#FFFFFF',
    color: '#546174',
    fontSize: 13,
  },
  labelFocused: { color: '#2673C9' },
  input: { minHeight: 56, paddingHorizontal: 14, paddingVertical: 14, fontSize: 16, color: '#17212B' },
  multiline: { minHeight: 112, textAlignVertical: 'top' },
  error: { color: '#B42318', fontSize: 13, marginTop: 5, marginLeft: 3 },
});
