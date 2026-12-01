package org.springframework.samples.petclinic.mcp.privacy;

import java.util.concurrent.ConcurrentHashMap;

import org.springframework.stereotype.Component;

/**
 * MCP セッションごとの個人情報利用同意。
 * 同意は「次の個人情報ツール呼び出し 1 回分」のワンショット（プロセス内メモリのみ）。
 */
@Component
public class PersonalDataConsentStore {

    private final ConcurrentHashMap<String, Boolean> consentBySession = new ConcurrentHashMap<>();

    public boolean hasConsent() {
        return Boolean.TRUE.equals(consentBySession.get(McpSessionContext.get()));
    }

    /**
     * 次の個人情報レスポンス 1 回分の同意を記録する。
     */
    public void grant() {
        consentBySession.put(McpSessionContext.get(), Boolean.TRUE);
    }

    /**
     * 同意を取り消し、以降は仮名化（または遮断）に戻す。
     */
    public void revoke() {
        consentBySession.remove(McpSessionContext.get());
    }

    /**
     * 個人情報を実名で返す直前に呼び、ワンショット同意を消費する。
     *
     * @return 消費前に同意があった場合 {@code true}
     */
    public boolean consume() {
        return consentBySession.remove(McpSessionContext.get()) != null;
    }
}
