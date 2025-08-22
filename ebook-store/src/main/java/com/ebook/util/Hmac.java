package com.ebook.util;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.apache.commons.codec.binary.Hex;

public class Hmac {
	public static String sha256Hex(String data, String secret) {
		try {
			System.out.println("AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA          :"+secret);
			Mac mac = Mac.getInstance("HmacSHA256");
			mac.init(new SecretKeySpec(secret.getBytes(), "HmacSHA256"));
			return Hex.encodeHexString(mac.doFinal(data.getBytes()));
		} catch (Exception e) {
			throw new RuntimeException(e);
		}
	}
}


//package com.ebook.util;
//
//import javax.crypto.Mac;
//import javax.crypto.spec.SecretKeySpec;
//import java.nio.charset.StandardCharsets;
//import org.apache.commons.codec.binary.Hex;
//
//public class Hmac {
//    public static String sha256Hex(String data, String secret) {
//        try {
//            Mac mac = Mac.getInstance("HmacSHA256");
//            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
//            return Hex.encodeHexString(mac.doFinal(data.getBytes(StandardCharsets.UTF_8)));
//        } catch (Exception e) {
//            throw new RuntimeException("Failed to compute HMAC-SHA256", e);
//        }
//    }
//}
