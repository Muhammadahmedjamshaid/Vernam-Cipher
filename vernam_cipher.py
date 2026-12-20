"""
Vernam Cipher (One-Time Pad) - Information Security Course Project

The Vernam cipher XORs each plaintext bit with a key bit.
    Encryption: C = P XOR K
    Decryption: P = C XOR K   (because K XOR K = 0)

Perfect secrecy (Shannon, 1949) holds only if the key is:
    1. truly random,
    2. at least as long as the message,
    3. never reused,
    4. kept secret.
"""

import secrets


# ---------------------------------------------------------------
# Core functions
# ---------------------------------------------------------------
def generate_key(length: int) -> bytes:
    """Generate a cryptographically secure random key of `length` bytes."""
    return secrets.token_bytes(length)


def xor_bytes(data: bytes, key: bytes) -> bytes:
    """XOR two byte strings of equal length."""
    if len(data) != len(key):
        raise ValueError("Key must be exactly as long as the message.")
    return bytes(d ^ k for d, k in zip(data, key))


def encrypt(plaintext: str):
    """Encrypt text. Returns (ciphertext_bytes, key_bytes)."""
    data = plaintext.encode("utf-8")
    key = generate_key(len(data))
    return xor_bytes(data, key), key


def decrypt(ciphertext: bytes, key: bytes) -> str:
    """Decrypt ciphertext using the key."""
    return xor_bytes(ciphertext, key).decode("utf-8")


# ---------------------------------------------------------------
# Classic textbook version: letters A-Z with modulo-26 addition
# ---------------------------------------------------------------
def encrypt_letters(plaintext: str, key: str) -> str:
    """Letter-based Vernam: C = (P + K) mod 26 (A=0 ... Z=25)."""
    plaintext = "".join(c for c in plaintext.upper() if c.isalpha())
    key = key.upper()
    if len(key) < len(plaintext):
        raise ValueError("Key must be at least as long as the message.")
    return "".join(
        chr((ord(p) - 65 + ord(k) - 65) % 26 + 65)
        for p, k in zip(plaintext, key)
    )


def decrypt_letters(ciphertext: str, key: str) -> str:
    return "".join(
        chr((ord(c) - ord(k)) % 26 + 65)
        for c, k in zip(ciphertext.upper(), key.upper())
    )


# ---------------------------------------------------------------
# Interactive menu
# ---------------------------------------------------------------
def encrypt_option():
    message = input("\nEnter message to encrypt: ")
    if not message:
        print("Message cannot be empty.")
        return
    ciphertext, key = encrypt(message)
    print(f"\nCiphertext (hex): {ciphertext.hex()}")
    print(f"Key (hex)       : {key.hex()}")
    print("Keep the key secret and use it only once.")


def decrypt_option():
    cipher_hex = input("\nEnter ciphertext (hex): ").strip()
    key_hex = input("Enter key (hex): ").strip()
    try:
        message = decrypt(bytes.fromhex(cipher_hex), bytes.fromhex(key_hex))
        print(f"\nDecrypted message: {message}")
    except ValueError as err:
        print(f"\nError: {err}. Check the ciphertext and key.")


def letters_option():
    text = input("\nEnter message (letters only): ")
    key = input("Enter key (letters, at least as long as the message): ")
    try:
        cipher = encrypt_letters(text, key)
        print(f"\nCiphertext: {cipher}")
        print(f"Decrypted : {decrypt_letters(cipher, key)}")
    except ValueError as err:
        print(f"\nError: {err}")


def main():
    while True:
        print("\n=== Vernam Cipher (One-Time Pad) ===")
        print("1. Encrypt a message")
        print("2. Decrypt a message")
        print("3. Letter-based example (A-Z, mod 26)")
        print("4. Exit")
        choice = input("Choose an option (1-4) ").strip()
        if choice == "1":
            encrypt_option()
        elif choice == "2":
            decrypt_option()
        elif choice == "3":
            letters_option()
        elif choice == "4":
            print()
            print("Goodbye!")
            break
        else:
            print("Invalid choice. Please enter 1-4.")


if __name__ == "__main__":
    main()