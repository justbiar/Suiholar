/// Suiholar DAO Governance Module
/// Bu modül token sahipleri için yönetişim özelliklerini sağlar
module suiholar::dao_governance {
    use sui::object::{Self, UID};
    use sui::transfer;
    use sui::tx_context::{Self, TxContext};
    use std::string::String;
    use sui::event;
    use sui::coin::{Self, Coin};
    use suiholar::research_project::{PROJECT_FINANCE_TOKEN, PROJECT_PAPER_TOKEN};

    /// Error codes
    const EINSUFFICIENT_TOKENS: u64 = 1;
    const EUNAUTHORIZED_VOTER: u64 = 2;
    const EVOTING_CLOSED: u64 = 3;
    const EINVALID_PROPOSAL: u64 = 4;
    const EALREADY_VOTED: u64 = 5;

    /// Yönetişim teklifi
    public struct Proposal has key, store {
        id: UID,
        title: String,
        description: String,
        proposer: address,
        yes_votes: u64,
        no_votes: u64,
        end_time: u64,
        is_active: bool,
        minimum_tokens_required: u64, // Oy kullanmak için minimum token sayısı
    }

    /// Oy verme kaydı
    public struct VoteRecord has key, store {
        id: UID,
        proposal_id: address,
        voter: address,
        vote: bool, // true = yes, false = no
        token_weight: u64, // Kaç token ile oy verildi
        timestamp: u64,
    }

    /// Token sahipliği kaydı (isteğe bağlı - SDK ile de yapılabilir)
    public struct TokenRegistry has key {
        id: UID,
        total_paper_tokens: u64,
        total_finance_tokens: u64,
    }

    /// Events
    public struct ProposalCreated has copy, drop {
        proposal_id: address,
        proposer: address,
        title: String,
        end_time: u64,
        timestamp: u64,
    }

    public struct VoteCasted has copy, drop {
        proposal_id: address,
        voter: address,
        vote: bool,
        token_weight: u64,
        timestamp: u64,
    }

    public struct ProposalClosed has copy, drop {
        proposal_id: address,
        yes_votes: u64,
        no_votes: u64,
        passed: bool,
        timestamp: u64,
    }

    /// Token registry oluştur
    public fun create_token_registry(ctx: &mut TxContext) {
        let registry = TokenRegistry {
            id: object::new(ctx),
            total_paper_tokens: 0,
            total_finance_tokens: 0,
        };
        
        transfer::share_object(registry);
    }

    /// Yeni yönetişim teklifi oluştur
    public fun create_proposal(
        title: String,
        description: String,
        duration_ms: u64, // Oylama süresi (milisaniye)
        minimum_tokens: u64, // Oy kullanmak için minimum token
        ctx: &mut TxContext
    ) {
        let proposal_id = object::new(ctx);
        let proposal_address = object::uid_to_address(&proposal_id);
        
        let proposal = Proposal {
            id: proposal_id,
            title,
            description,
            proposer: tx_context::sender(ctx),
            yes_votes: 0,
            no_votes: 0,
            end_time: tx_context::epoch_timestamp_ms(ctx) + duration_ms,
            is_active: true,
            minimum_tokens_required: minimum_tokens,
        };

        // Event emit et
        event::emit(ProposalCreated {
            proposal_id: proposal_address,
            proposer: tx_context::sender(ctx),
            title: proposal.title,
            end_time: proposal.end_time,
            timestamp: tx_context::epoch_timestamp_ms(ctx),
        });

        transfer::share_object(proposal);
    }

    /// Finance token ile oy kullan
    public fun vote_with_finance_tokens(
        proposal: &mut Proposal,
        tokens: &Coin<PROJECT_FINANCE_TOKEN>,
        vote: bool, // true = yes, false = no
        ctx: &mut TxContext
    ) {
        let current_time = tx_context::epoch_timestamp_ms(ctx);
        let voter = tx_context::sender(ctx);
        let token_amount = coin::value(tokens);
        
        // Validations
        assert!(proposal.is_active, EVOTING_CLOSED);
        assert!(current_time <= proposal.end_time, EVOTING_CLOSED);
        assert!(token_amount >= proposal.minimum_tokens_required, EINSUFFICIENT_TOKENS);

        // Oy kaydet
        let vote_record = VoteRecord {
            id: object::new(ctx),
            proposal_id: object::uid_to_address(&proposal.id),
            voter,
            vote,
            token_weight: token_amount,
            timestamp: current_time,
        };

        // Oyları güncelle
        if (vote) {
            proposal.yes_votes = proposal.yes_votes + token_amount;
        } else {
            proposal.no_votes = proposal.no_votes + token_amount;
        };

        // Event emit et
        event::emit(VoteCasted {
            proposal_id: object::uid_to_address(&proposal.id),
            voter,
            vote,
            token_weight: token_amount,
            timestamp: current_time,
        });

        transfer::transfer(vote_record, voter);
    }

    /// Paper token ile oy kullan
    public fun vote_with_paper_tokens(
        proposal: &mut Proposal,
        tokens: &Coin<PROJECT_PAPER_TOKEN>,
        vote: bool,
        ctx: &mut TxContext
    ) {
        let current_time = tx_context::epoch_timestamp_ms(ctx);
        let voter = tx_context::sender(ctx);
        let token_amount = coin::value(tokens);
        
        // Validations
        assert!(proposal.is_active, EVOTING_CLOSED);
        assert!(current_time <= proposal.end_time, EVOTING_CLOSED);
        assert!(token_amount >= proposal.minimum_tokens_required, EINSUFFICIENT_TOKENS);

        // Oy kaydet
        let vote_record = VoteRecord {
            id: object::new(ctx),
            proposal_id: object::uid_to_address(&proposal.id),
            voter,
            vote,
            token_weight: token_amount,
            timestamp: current_time,
        };

        // Oyları güncelle (paper token'lar daha fazla ağırlık alabilir)
        let weighted_votes = token_amount * 2; // Paper token'lar 2x ağırlık
        if (vote) {
            proposal.yes_votes = proposal.yes_votes + weighted_votes;
        } else {
            proposal.no_votes = proposal.no_votes + weighted_votes;
        };

        // Event emit et
        event::emit(VoteCasted {
            proposal_id: object::uid_to_address(&proposal.id),
            voter,
            vote,
            token_weight: weighted_votes,
            timestamp: current_time,
        });

        transfer::transfer(vote_record, voter);
    }

    /// Teklifi kapat ve sonucu açıkla
    public fun close_proposal(proposal: &mut Proposal, ctx: &mut TxContext) {
        let current_time = tx_context::epoch_timestamp_ms(ctx);
        
        // Sadece süre dolmuşsa veya teklif sahibi kapatabilir
        assert!(
            current_time > proposal.end_time || tx_context::sender(ctx) == proposal.proposer,
            EUNAUTHORIZED_VOTER
        );
        
        proposal.is_active = false;
        let passed = proposal.yes_votes > proposal.no_votes;

        // Event emit et
        event::emit(ProposalClosed {
            proposal_id: object::uid_to_address(&proposal.id),
            yes_votes: proposal.yes_votes,
            no_votes: proposal.no_votes,
            passed,
            timestamp: current_time,
        });
    }

    // ======================== TOKEN SORGULAMA YARDIMCı FONKSİYONLARI ========================
    
    /// NOT: Bu fonksiyonlar Move tarafında temel bilgileri sağlar.
    /// Gerçek token sorgulamaları TypeScript SDK ile yapılmalıdır:
    /// 
    /// // Kullanıcının finance token'larını sorgula:
    /// const financeTokens = await client.getCoins({
    ///     owner: userAddress,
    ///     coinType: `${PACKAGE_ID}::research_project::PROJECT_FINANCE_TOKEN`
    /// });
    /// 
    /// // Kullanıcının paper token'larını sorgula:
    /// const paperTokens = await client.getCoins({
    ///     owner: userAddress,
    ///     coinType: `${PACKAGE_ID}::research_project::PROJECT_PAPER_TOKEN`
    /// });

    /// Registry'den toplam token istatistiklerini al
    public fun get_total_token_stats(registry: &TokenRegistry): (u64, u64) {
        (registry.total_paper_tokens, registry.total_finance_tokens)
    }

    /// Teklif detaylarını al
    public fun get_proposal_details(proposal: &Proposal): (String, String, address, u64, u64, u64, bool) {
        (
            proposal.title,
            proposal.description,
            proposal.proposer,
            proposal.yes_votes,
            proposal.no_votes,
            proposal.end_time,
            proposal.is_active
        )
    }

    /// Oy kullanmak için gereken minimum token miktarını al
    public fun get_minimum_tokens_required(proposal: &Proposal): u64 {
        proposal.minimum_tokens_required
    }

    /// Teklif durumu özeti
    public fun get_voting_summary(proposal: &Proposal): (u64, u64, bool, u64) {
        let current_time_placeholder = 0; // Bu gerçek uygulamada current time olacak
        let is_voting_open = proposal.is_active && (current_time_placeholder <= proposal.end_time);
        
        (
            proposal.yes_votes,
            proposal.no_votes,
            is_voting_open,
            proposal.end_time
        )
    }

    // ======================== GETTER FONKSİYONLARI ========================

    public fun get_vote_record_info(vote_record: &VoteRecord): (address, address, bool, u64, u64) {
        (
            vote_record.proposal_id,
            vote_record.voter,
            vote_record.vote,
            vote_record.token_weight,
            vote_record.timestamp
        )
    }
}