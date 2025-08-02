-- Create user table
CREATE TABLE `user` (
  `user_id` bigint NOT NULL AUTO_INCREMENT,
  `email` varchar(255) NOT NULL,
  `full_name` varchar(255) NOT NULL,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `uk_user_email` (`email`)
);

-- Create workspace table
CREATE TABLE `workspace` (
  `workspace_id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `owner_id` bigint NOT NULL,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`workspace_id`),
  KEY `fk_workspace_owner` (`owner_id`),
  CONSTRAINT `fk_workspace_owner` FOREIGN KEY (`owner_id`) REFERENCES `user` (`user_id`)
);

-- Create role table
CREATE TABLE `role` (
  `role_id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `description` text COMMENT 'Human-readable description of role',
  `is_system_role` boolean NOT NULL DEFAULT FALSE COMMENT 'true for built-in roles, false for custom',
  `workspace_id` bigint NULL COMMENT 'null for system roles, workspace_id for custom roles',
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`role_id`),
  KEY `fk_role_workspace` (`workspace_id`),
  CONSTRAINT `fk_role_workspace` FOREIGN KEY (`workspace_id`) REFERENCES `workspace` (`workspace_id`)
);

-- Create workspace_member table
CREATE TABLE `workspace_member` (
  `user_id` bigint NOT NULL,
  `workspace_id` bigint NOT NULL,
  `role_id` bigint NOT NULL COMMENT 'Links to Role for permissions',
  `joined_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`, `workspace_id`),
  KEY `fk_workspace_member_workspace` (`workspace_id`),
  KEY `fk_workspace_member_role` (`role_id`),
  CONSTRAINT `fk_workspace_member_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`),
  CONSTRAINT `fk_workspace_member_workspace` FOREIGN KEY (`workspace_id`) REFERENCES `workspace` (`workspace_id`),
  CONSTRAINT `fk_workspace_member_role` FOREIGN KEY (`role_id`) REFERENCES `role` (`role_id`)
);

-- Create permission table
CREATE TABLE `permission` (
  `permission_id` bigint NOT NULL AUTO_INCREMENT,
  `resource` varchar(255) NOT NULL COMMENT 'e.g., ''campaigns'', ''content'', ''billing'', ''members''',
  `action` varchar(255) NOT NULL COMMENT 'e.g., ''create'', ''read'', ''update'', ''delete'', ''publish''',
  `permission_key` varchar(255) NOT NULL COMMENT 'e.g., ''campaigns:create'', ''billing:read''',
  `description` text COMMENT 'Human-readable description',
  PRIMARY KEY (`permission_id`),
  UNIQUE KEY `uk_permission_key` (`permission_key`)
);

-- Create role_permission table
CREATE TABLE `role_permission` (
  `role_id` bigint NOT NULL,
  `permission_id` bigint NOT NULL,
  PRIMARY KEY (`role_id`, `permission_id`),
  KEY `fk_role_permission_permission` (`permission_id`),
  CONSTRAINT `fk_role_permission_role` FOREIGN KEY (`role_id`) REFERENCES `role` (`role_id`),
  CONSTRAINT `fk_role_permission_permission` FOREIGN KEY (`permission_id`) REFERENCES `permission` (`permission_id`)
);

-- Create resource_permission_override table
CREATE TABLE `resource_permission_override` (
  `override_id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `workspace_id` bigint NOT NULL,
  `resource_type` varchar(255) NOT NULL COMMENT 'e.g., ''campaign'', ''ad_account'', ''content_group''',
  `resource_id` bigint NOT NULL COMMENT 'ID of the specific resource',
  `permission_id` bigint NOT NULL,
  `granted` boolean NOT NULL COMMENT 'true = granted, false = explicitly denied',
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `created_by` bigint NOT NULL COMMENT 'User who granted this override',
  PRIMARY KEY (`override_id`),
  KEY `fk_resource_override_user` (`user_id`),
  KEY `fk_resource_override_workspace` (`workspace_id`),
  KEY `fk_resource_override_permission` (`permission_id`),
  KEY `fk_resource_override_created_by` (`created_by`),
  CONSTRAINT `fk_resource_override_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`),
  CONSTRAINT `fk_resource_override_workspace` FOREIGN KEY (`workspace_id`) REFERENCES `workspace` (`workspace_id`),
  CONSTRAINT `fk_resource_override_permission` FOREIGN KEY (`permission_id`) REFERENCES `permission` (`permission_id`),
  CONSTRAINT `fk_resource_override_created_by` FOREIGN KEY (`created_by`) REFERENCES `user` (`user_id`)
);

-- Create subscription table
CREATE TABLE `subscription` (
  `workspace_id` bigint NOT NULL,
  `stripe_subscription_id` varchar(255) NOT NULL,
  `stripe_customer_id` varchar(255) NOT NULL,
  PRIMARY KEY (`workspace_id`),
  UNIQUE KEY `uk_subscription_stripe_subscription` (`stripe_subscription_id`),
  UNIQUE KEY `uk_subscription_stripe_customer` (`stripe_customer_id`),
  CONSTRAINT `fk_subscription_workspace` FOREIGN KEY (`workspace_id`) REFERENCES `workspace` (`workspace_id`)
);

-- Create connected_account table
CREATE TABLE `connected_account` (
  `account_id` bigint NOT NULL AUTO_INCREMENT,
  `workspace_id` bigint NOT NULL,
  `platform` varchar(50) NOT NULL COMMENT '''FACEBOOK'', ''INSTAGRAM'', ''LINKEDIN_PAGE'', etc.',
  `external_account_id` varchar(255) NOT NULL COMMENT 'e.g., Facebook Page ID',
  `account_name` varchar(255) NOT NULL,
  `encrypted_access_token` text NOT NULL,
  PRIMARY KEY (`account_id`),
  UNIQUE KEY `uk_connected_account` (`workspace_id`, `platform`, `external_account_id`),
  CONSTRAINT `fk_connected_account_workspace` FOREIGN KEY (`workspace_id`) REFERENCES `workspace` (`workspace_id`)
);

-- Create ad_campaign table
CREATE TABLE `ad_campaign` (
  `ad_campaign_id` bigint NOT NULL AUTO_INCREMENT COMMENT 'L1: Campaign',
  `ad_account_id` bigint NOT NULL COMMENT 'Links campaign to a specific ad account and platform',
  `workspace_id` bigint NOT NULL,
  `name` varchar(255) NOT NULL,
  `objective` varchar(50) NOT NULL COMMENT 'Platform-specific, e.g., ''CONVERSIONS'', ''SEARCH'', ''VIDEO_VIEWS''',
  `status` varchar(50) NOT NULL,
  `external_campaign_id` varchar(255) NULL,
  `created_by` bigint NOT NULL COMMENT 'User who created this campaign',
  PRIMARY KEY (`ad_campaign_id`),
  UNIQUE KEY `uk_ad_campaign_external` (`workspace_id`, `external_campaign_id`),
  KEY `fk_ad_campaign_created_by` (`created_by`),
  CONSTRAINT `fk_ad_campaign_workspace` FOREIGN KEY (`workspace_id`) REFERENCES `workspace` (`workspace_id`),
  CONSTRAINT `fk_ad_campaign_created_by` FOREIGN KEY (`created_by`) REFERENCES `user` (`user_id`)
);

-- Create ad_group table
CREATE TABLE `ad_group` (
  `ad_group_id` bigint NOT NULL AUTO_INCREMENT COMMENT 'L2: Ad Group (Meta: Ad Set)',
  `ad_campaign_id` bigint NOT NULL,
  `workspace_id` bigint NOT NULL,
  `name` varchar(255) NOT NULL COMMENT 'e.g., ''US Women 25-45 - Lookalike''',
  `targeting_spec` json NOT NULL COMMENT 'Platform-specific audience, location, etc.',
  `budget` decimal(10, 2) NOT NULL,
  `status` varchar(50) NOT NULL,
  `external_ad_group_id` varchar(255) NULL,
  PRIMARY KEY (`ad_group_id`),
  UNIQUE KEY `uk_ad_group_external` (`workspace_id`, `external_ad_group_id`),
  KEY `fk_ad_group_campaign` (`ad_campaign_id`),
  CONSTRAINT `fk_ad_group_campaign` FOREIGN KEY (`ad_campaign_id`) REFERENCES `ad_campaign` (`ad_campaign_id`),
  CONSTRAINT `fk_ad_group_workspace` FOREIGN KEY (`workspace_id`) REFERENCES `workspace` (`workspace_id`)
);

-- Create ad_creative table
CREATE TABLE `ad_creative` (
  `ad_creative_id` bigint NOT NULL AUTO_INCREMENT COMMENT 'The visual part of an ad',
  `workspace_id` bigint NOT NULL,
  `name` varchar(255) NOT NULL COMMENT 'e.g., ''Video Ad v1 - 15s''',
  `creative_spec` json NOT NULL COMMENT 'Handles different structures (Meta vs. Google Assets)',
  `source_asset_id` bigint NULL COMMENT 'Optional: link to organic Asset',
  `external_creative_id` varchar(255) NULL,
  PRIMARY KEY (`ad_creative_id`),
  UNIQUE KEY `uk_ad_creative_external` (`workspace_id`, `external_creative_id`),
  CONSTRAINT `fk_ad_creative_workspace` FOREIGN KEY (`workspace_id`) REFERENCES `workspace` (`workspace_id`)
);

-- Create ad table
CREATE TABLE `ad` (
  `ad_id` bigint NOT NULL AUTO_INCREMENT,
  `ad_group_id` bigint NOT NULL,
  `ad_creative_id` bigint NOT NULL,
  `workspace_id` bigint NOT NULL,
  `name` varchar(255) NOT NULL,
  `status` varchar(50) NOT NULL,
  `external_ad_id` varchar(255) NULL,
  PRIMARY KEY (`ad_id`),
  UNIQUE KEY `uk_ad_external` (`workspace_id`, `external_ad_id`),
  KEY `fk_ad_group` (`ad_group_id`),
  KEY `fk_ad_creative` (`ad_creative_id`),
  CONSTRAINT `fk_ad_group` FOREIGN KEY (`ad_group_id`) REFERENCES `ad_group` (`ad_group_id`),
  CONSTRAINT `fk_ad_creative` FOREIGN KEY (`ad_creative_id`) REFERENCES `ad_creative` (`ad_creative_id`),
  CONSTRAINT `fk_ad_workspace` FOREIGN KEY (`workspace_id`) REFERENCES `workspace` (`workspace_id`)
);

-- Create pending_content_group table
CREATE TABLE `pending_content_group` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `workspace_id` bigint NOT NULL,
  `base_spec` json NOT NULL,
  `scheduled_at` int NOT NULL,
  `created_by` bigint NOT NULL COMMENT 'User who created this content group',
  PRIMARY KEY (`id`),
  KEY `fk_content_group_workspace` (`workspace_id`),
  KEY `fk_content_group_created_by` (`created_by`),
  CONSTRAINT `fk_content_group_workspace` FOREIGN KEY (`workspace_id`) REFERENCES `workspace` (`workspace_id`),
  CONSTRAINT `fk_content_group_created_by` FOREIGN KEY (`created_by`) REFERENCES `user` (`user_id`)
);

-- Create unified_content table
CREATE TABLE `unified_content` (
  `post_id` bigint NOT NULL AUTO_INCREMENT,
  `group_id` bigint NOT NULL,
  `connected_account_id` bigint NOT NULL,
  `external_post_id` varchar(255) NULL,
  `placement_spec` json NOT NULL COMMENT 'placement specific specs',
  `created_by` bigint NOT NULL COMMENT 'User who created this content',
  PRIMARY KEY (`post_id`),
  UNIQUE KEY `uk_unified_content_external` (`connected_account_id`, `external_post_id`),
  KEY `fk_unified_content_group` (`group_id`),
  KEY `fk_unified_content_created_by` (`created_by`),
  CONSTRAINT `fk_unified_content_group` FOREIGN KEY (`group_id`) REFERENCES `pending_content_group` (`id`),
  CONSTRAINT `fk_unified_content_account` FOREIGN KEY (`connected_account_id`) REFERENCES `connected_account` (`account_id`),
  CONSTRAINT `fk_unified_content_created_by` FOREIGN KEY (`created_by`) REFERENCES `user` (`user_id`)
);

-- Create content_metric table
CREATE TABLE `content_metric` (
  `post_id` bigint NOT NULL,
  `date` date NOT NULL,
  `impressions` int NOT NULL,
  `likes` int NOT NULL,
  PRIMARY KEY (`post_id`, `date`),
  CONSTRAINT `fk_content_metric_post` FOREIGN KEY (`post_id`) REFERENCES `unified_content` (`post_id`)
);
