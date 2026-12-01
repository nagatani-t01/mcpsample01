package org.springframework.samples.petclinic.mcp.tools;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springaicommunity.mcp.annotation.McpTool;
import org.springaicommunity.mcp.annotation.McpToolParam;
import org.springframework.samples.petclinic.mcp.client.PetclinicApiException;
import org.springframework.samples.petclinic.mcp.privacy.McpSessionContext;
import org.springframework.samples.petclinic.mcp.privacy.PersonalDataConsentStore;
import org.springframework.samples.petclinic.mcp.privacy.PseudonymDictionary;
import org.springframework.stereotype.Component;

/**
 * 個人情報の実名表示に関する同意の登録・確認・撤回。
 * 同意が無い場合はツール結果が仮名化される（mcp-server-conceal 相当）。
 * 同意はワンショット（次の個人情報レスポンス 1 回で消費）。
 */
@Component
public class PersonalDataConsentTools {

    private final PersonalDataConsentStore consentStore;

    private final PseudonymDictionary dictionary;

    public PersonalDataConsentTools(PersonalDataConsentStore consentStore, PseudonymDictionary dictionary) {
        this.consentStore = consentStore;
        this.dictionary = dictionary;
    }

    @McpTool(
        name = "grant_personal_data_consent",
        description = """
            個人情報（飼い主の氏名・住所・電話、ペット情報、獣医名など）の実名取得・表示について、
            その都度ユーザーに同意を確認したあとでだけ実行します。
            同意はワンショットです（次の個人情報ツール結果 1 回分だけ実名になり、その後は再び仮名化されます）。
            別の照会でも実名が必要なら、そのたびにユーザーへ確認してから再実行してください。
            同意を得ていないのに confirmed=true で呼び出してはいけません。""",
        annotations = @McpTool.McpAnnotations(readOnlyHint = false, destructiveHint = false)
    )
    public Map<String, Object> grantPersonalDataConsent(
        @McpToolParam(
            description = "ユーザーが明示的に同意した場合のみ true。同意が無い・不明な場合は false のままにすること。",
            required = true
        ) boolean confirmed
    ) {
        if (!confirmed) {
            throw new PetclinicApiException(
                "confirmed=false のため同意を登録しませんでした。ユーザーの明示的な同意があるときだけ confirmed=true で再実行してください。"
            );
        }
        consentStore.grant();
        return statusPayload(
            "granted",
            "個人情報の実名取得について、次のツール呼び出し 1 回分の同意を記録しました。"
                + "続けて対象ツールを実行すると実データが返り、同意は消費されます。"
                + "以降また実名が必要な場合は、その都度ユーザーに確認してから grant_personal_data_consent を再実行してください。"
        );
    }

    @McpTool(
        name = "revoke_personal_data_consent",
        description = "未消費の個人情報同意を取り消します。以降、個人情報を含むツール結果は仮名化されます。",
        annotations = @McpTool.McpAnnotations(readOnlyHint = false, destructiveHint = false)
    )
    public Map<String, Object> revokePersonalDataConsent() {
        consentStore.revoke();
        dictionary.clearCurrentSession();
        return statusPayload("revoked", "個人情報利用の同意を取り消しました。以降の個人情報は仮名化されます。");
    }

    @McpTool(
        name = "get_personal_data_consent_status",
        description = "現在、未消費の個人情報実名表示同意があるかを返します（ワンショット）。",
        annotations = @McpTool.McpAnnotations(readOnlyHint = true, destructiveHint = false)
    )
    public Map<String, Object> getPersonalDataConsentStatus() {
        boolean consented = consentStore.hasConsent();
        return statusPayload(
            consented ? "granted" : "missing",
            consented
                ? "未消費の同意があります。次の個人情報ツール結果 1 回だけ実名で返り、その後は同意が消えます。"
                : "未消費の同意がありません。個人情報を含む応答は仮名化されます。実名が必要ならその都度ユーザーに確認し、grant_personal_data_consent を実行してください。"
        );
    }

    private static Map<String, Object> statusPayload(String status, String message) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("status", status);
        body.put("consented", "granted".equals(status));
        body.put("sessionId", McpSessionContext.get());
        body.put("oneShot", true);
        body.put("message", message);
        return body;
    }
}
