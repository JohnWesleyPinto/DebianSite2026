package sistema_checkin_debianday.sistema_checkin_debianday.core.utils;

public final class CpfValidator {
    private CpfValidator() {
    }

    public static boolean isValid(String value) {
        if (value == null) {
            return false;
        }

        String cpf = clean(value);
        if (cpf.length() != 11 || cpf.chars().distinct().count() == 1) {
            return false;
        }

        int digit = checkDigit(cpf, 9, 10);
        if (digit != Character.getNumericValue(cpf.charAt(9))) {
            return false;
        }

        return checkDigit(cpf, 10, 11) == Character.getNumericValue(cpf.charAt(10));
    }

    public static String clean(String value) {
        return value == null ? null : value.replaceAll("\\D", "");
    }

    private static int checkDigit(String cpf, int length, int weight) {
        int sum = 0;
        for (int i = 0; i < length; i++) {
            sum += Character.getNumericValue(cpf.charAt(i)) * (weight - i);
        }
        int result = (sum * 10) % 11;
        return result == 10 || result == 11 ? 0 : result;
    }
}
